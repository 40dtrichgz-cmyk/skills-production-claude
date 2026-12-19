import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  announcements,
  bankSettings,
  downloads,
  faqs,
  orders,
  paymentEvents,
  paymentSlips,
  productCategories,
  products,
  productVersions,
  profiles,
  savedProducts,
  showcaseItems,
  subscriptionPlans,
  subscriptions,
  trials,
  trialUsage,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  checkProductDownloadAccess,
  getActiveSubscriptionForProfile,
  syncSubscriptionEntitlements,
} from './src/lib/entitlements.ts';
import {
  createDownloadToken,
  createRepoBundleToken,
  verifyDownloadToken,
  verifyRepoBundleToken,
} from './src/lib/signing.ts';
import { buildSkillPackageZip } from './src/lib/zipBuilder.ts';
import {
  getStripeClient,
  getStripeWebhookSecret,
  isStripeConfigured,
  isStripeWebhookConfigured,
} from './src/lib/stripe.ts';
import { adminRouter } from './src/routes/admin.ts';
import { buildRepoBundleMarkdown, STUDIO_REPOS_SECURE } from './src/server/studioRepos.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);

// ---------------------------------------------------------------------------
// 1. Stripe Webhook — MUST use raw body BEFORE express.json()
// ---------------------------------------------------------------------------
app.post(
  '/api/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const stripe = getStripeClient();
    const webhookSecret = getStripeWebhookSecret();
    if (!stripe || !webhookSecret) {
      res.status(503).json({ error: 'Stripe webhook secret is not configured.' });
      return;
    }

    const sig = req.headers['stripe-signature'];
    if (!sig || typeof sig !== 'string') {
      res.status(400).json({ error: 'Missing Stripe signature header.' });
      return;
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
      console.error('Stripe webhook signature verification failed:', err);
      res.status(400).json({ error: 'Webhook signature verification failed.' });
      return;
    }

    try {
      // Idempotency check
      const existing = await db
        .select()
        .from(paymentEvents)
        .where(eq(paymentEvents.providerEventId, event.id))
        .limit(1);

      if (existing.length > 0) {
        res.json({ received: true, duplicate: true });
        return;
      }

      await db.insert(paymentEvents).values({
        provider: 'stripe',
        providerEventId: event.id,
        eventType: event.type,
        payloadSummary: { objectId: (event.data.object as { id?: string }).id ?? '' },
        status: 'processed',
      });

      // Handle subscription lifecycle events strictly server-side
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const profileId = Number(session.metadata?.['profileId']);
        const planId = Number(session.metadata?.['planId']);
        const subscriptionId = typeof session.subscription === 'string' ? session.subscription : '';
        const customerId = typeof session.customer === 'string' ? session.customer : '';

        if (session.id) {
          await db
            .update(orders)
            .set({ status: 'paid', updatedAt: new Date() })
            .where(eq(orders.providerSessionId, session.id));
        }

        if (Number.isInteger(profileId) && profileId > 0 && Number.isInteger(planId) && planId > 0 && subscriptionId) {
          const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          await db
            .insert(subscriptions)
            .values({
              profileId,
              planId,
              provider: 'stripe',
              providerCustomerId: customerId,
              providerSubscriptionId: subscriptionId,
              status: 'active',
              currentPeriodStart: new Date(),
              currentPeriodEnd: periodEnd,
              cancelAtPeriodEnd: false,
            })
            .onConflictDoUpdate({
              target: subscriptions.providerSubscriptionId,
              set: {
                planId,
                status: 'active',
                currentPeriodEnd: periodEnd,
                cancelAtPeriodEnd: false,
                updatedAt: new Date(),
              },
            });

          await syncSubscriptionEntitlements(profileId);
        }
      } else if (
        event.type === 'customer.subscription.updated' ||
        event.type === 'customer.subscription.deleted'
      ) {
        const subObj = event.data.object;
        const [localSub] = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.providerSubscriptionId, subObj.id))
          .limit(1);

        if (localSub) {
          const nextStatus =
            event.type === 'customer.subscription.deleted' ? 'canceled' : subObj.status;
          const periodEndSec = (subObj as unknown as { current_period_end?: number }).current_period_end;
          const currentPeriodEnd = periodEndSec ? new Date(periodEndSec * 1000) : localSub.currentPeriodEnd;
          let graceUntil: Date | null = null;
          if (nextStatus === 'past_due') {
            const [plan] = await db
              .select()
              .from(subscriptionPlans)
              .where(eq(subscriptionPlans.id, localSub.planId))
              .limit(1);
            const days = plan?.gracePeriodDays ?? 3;
            graceUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
          }

          await db
            .update(subscriptions)
            .set({
              status: nextStatus,
              currentPeriodEnd,
              cancelAtPeriodEnd: Boolean(subObj.cancel_at_period_end),
              graceUntil,
              updatedAt: new Date(),
            })
            .where(eq(subscriptions.id, localSub.id));

          await syncSubscriptionEntitlements(localSub.profileId);
        }
      } else if (event.type === 'invoice.payment_failed') {
        const invoiceObj = event.data.object as unknown as { subscription?: string };
        if (invoiceObj.subscription) {
          const [localSub] = await db
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.providerSubscriptionId, invoiceObj.subscription))
            .limit(1);
          if (localSub) {
            const [plan] = await db
              .select()
              .from(subscriptionPlans)
              .where(eq(subscriptionPlans.id, localSub.planId))
              .limit(1);
            const graceUntil = new Date(Date.now() + (plan?.gracePeriodDays ?? 3) * 24 * 60 * 60 * 1000);
            await db
              .update(subscriptions)
              .set({ status: 'past_due', graceUntil, updatedAt: new Date() })
              .where(eq(subscriptions.id, localSub.id));
            await syncSubscriptionEntitlements(localSub.profileId);
          }
        }
      } else if (event.type === 'charge.refunded') {
        const charge = event.data.object as unknown as { payment_intent?: string };
        if (charge.payment_intent) {
          // Record refund status for audit visibility
          await db
            .update(paymentEvents)
            .set({ payloadSummary: { refundedIntent: charge.payment_intent } })
            .where(eq(paymentEvents.providerEventId, event.id));
        }
      }

      res.json({ received: true });
    } catch (err) {
      console.error('Webhook processing error:', err);
      res.status(500).json({ error: 'Webhook processing failed.' });
    }
  },
);

app.use(express.json({ limit: '3mb' }));

// ---------------------------------------------------------------------------
// 2. Public Catalog, Skills Map, Plans, Showcase, FAQs
// ---------------------------------------------------------------------------
async function fetchEnrichedPublicProducts() {
  const prods = await db
    .select()
    .from(products)
    .where(eq(products.visibility, 'published'))
    .orderBy(products.featuredOrder, desc(products.createdAt));
  const trialRows = await db.select().from(trials);
  const versionRows = await db.select().from(productVersions).orderBy(desc(productVersions.releasedAt));

  return prods.map((p) => {
    const prodVersions = versionRows.filter((v) => v.productId === p.id);
    const latest = prodVersions.find((v) => v.isLatest) ?? prodVersions[0] ?? null;
    return {
      ...p,
      trial: trialRows.find((t) => t.productId === p.id) ?? null,
      latestVersion: latest,
      versions: prodVersions,
    };
  });
}

app.get('/api/bootstrap', async (_req, res) => {
  try {
    await ensureSeeded();
    const [enrichedProducts, categories, plans, showcase, faqRows, activeAnnouncements, bankRows] = await Promise.all([
      fetchEnrichedPublicProducts(),
      db.select().from(productCategories).orderBy(productCategories.sortOrder),
      db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true)).orderBy(subscriptionPlans.sortOrder),
      db.select().from(showcaseItems).where(eq(showcaseItems.isPublished, true)).orderBy(showcaseItems.sortOrder),
      db.select().from(faqs).where(eq(faqs.isPublished, true)).orderBy(faqs.sortOrder),
      db.select().from(announcements).where(eq(announcements.isActive, true)).orderBy(desc(announcements.createdAt)).limit(1),
      db.select().from(bankSettings).limit(1),
    ]);

    const bank = bankRows[0] ?? {
      bankName: '',
      accountName: '',
      accountNumber: '',
      promptpayId: '',
      qrImageData: '',
      instructions:
        'สแกน QR Code โอนเงินตามยอดแพ็กเกจ แล้วอัปโหลดรูปสลิปโอนเงิน ระบบจะเปิดสิทธิ์สมาชิกและปลดล็อกคลัง GitHub หลังจากผู้ดูแลตรวจสอบและอนุมัติแล้วเท่านั้น',
      isConfigured: false,
    };

    res.json({
      products: enrichedProducts,
      categories,
      plans,
      showcase,
      faqs: faqRows,
      announcement: activeAnnouncements[0] ?? null,
      bankSettings: {
        bankName: bank.bankName,
        accountName: bank.accountName,
        accountNumber: bank.accountNumber,
        promptpayId: bank.promptpayId,
        qrImageData: bank.qrImageData,
        instructions: bank.instructions,
        isConfigured: bank.isConfigured,
      },
      stripeConfigured: isStripeConfigured(),
      webhookConfigured: isStripeWebhookConfigured(),
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลแพลตฟอร์มได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

app.get('/api/products', async (_req, res) => {
  try {
    await ensureSeeded();
    const enriched = await fetchEnrichedPublicProducts();
    res.json({ products: enriched });
  } catch (err) {
    console.error('Products list error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดแคตตาล็อกทักษะได้' });
  }
});

app.get('/api/products/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const all = await fetchEnrichedPublicProducts();
    const product = all.find((p) => p.slug === slug);
    if (!product) {
      res.status(404).json({ error: 'ไม่พบทักษะที่ค้นหา' });
      return;
    }
    const related = all.filter((p) => product.relatedSlugs.includes(p.slug));
    res.json({ product, related });
  } catch (err) {
    console.error('Product detail error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดรายละเอียดทักษะได้' });
  }
});

app.get('/api/plans', async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.isActive, true))
      .orderBy(subscriptionPlans.sortOrder);
    res.json({ plans: rows, stripeConfigured: isStripeConfigured() });
  } catch (err) {
    console.error('Plans error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดแพ็กเกจสมาชิกได้' });
  }
});

// ---------------------------------------------------------------------------
// 3. Authenticated User Profile, Trials, Saved Skills, Downloads, Billing
// ---------------------------------------------------------------------------
app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const profileId = req.profileId!;
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, profileId)).limit(1);
    const activeSub = await getActiveSubscriptionForProfile(profileId);
    const savedRows = await db.select().from(savedProducts).where(eq(savedProducts.profileId, profileId));

    const userTrials = await db
      .select({
        id: trialUsage.id,
        productId: trialUsage.productId,
        productSlug: products.slug,
        productName: products.name,
        startedAt: trialUsage.startedAt,
        expiresAt: trialUsage.expiresAt,
        downloadsUsed: trialUsage.downloadsUsed,
        downloadLimit: trialUsage.downloadLimit,
        status: trialUsage.status,
      })
      .from(trialUsage)
      .innerJoin(products, eq(trialUsage.productId, products.id))
      .where(eq(trialUsage.profileId, profileId))
      .orderBy(desc(trialUsage.startedAt));

    // Expire overdue trials dynamically on read
    const now = new Date();
    for (const t of userTrials) {
      if (t.status === 'active' && t.expiresAt <= now) {
        t.status = 'expired';
        await db.update(trialUsage).set({ status: 'expired' }).where(eq(trialUsage.id, t.id));
      }
    }

    const userDownloads = await db
      .select({
        id: downloads.id,
        productId: downloads.productId,
        productSlug: products.slug,
        productName: products.name,
        versionLabel: downloads.versionLabel,
        accessSource: downloads.accessSource,
        downloadedAt: downloads.downloadedAt,
      })
      .from(downloads)
      .innerJoin(products, eq(downloads.productId, products.id))
      .where(eq(downloads.profileId, profileId))
      .orderBy(desc(downloads.downloadedAt))
      .limit(50);

    const userOrders = await db
      .select({
        id: orders.id,
        planName: subscriptionPlans.name,
        amountThb: orders.amountThb,
        currency: orders.currency,
        status: orders.status,
        provider: orders.provider,
        paymentMethodLabel: orders.paymentMethodLabel,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(subscriptionPlans, eq(orders.planId, subscriptionPlans.id))
      .where(eq(orders.profileId, profileId))
      .orderBy(desc(orders.createdAt))
      .limit(30);

    const userSlips = await db
      .select({
        id: paymentSlips.id,
        orderId: paymentSlips.orderId,
        planId: paymentSlips.planId,
        planName: subscriptionPlans.name,
        amountThb: paymentSlips.amountThb,
        transferDate: paymentSlips.transferDate,
        transferTime: paymentSlips.transferTime,
        senderBank: paymentSlips.senderBank,
        referenceNote: paymentSlips.referenceNote,
        status: paymentSlips.status,
        adminNote: paymentSlips.adminNote,
        reviewedAt: paymentSlips.reviewedAt,
        createdAt: paymentSlips.createdAt,
      })
      .from(paymentSlips)
      .leftJoin(subscriptionPlans, eq(paymentSlips.planId, subscriptionPlans.id))
      .where(eq(paymentSlips.profileId, profileId))
      .orderBy(desc(paymentSlips.createdAt))
      .limit(30);

    const effectiveTierLevel = req.isAdmin ? 2 : activeSub?.plan.tierLevel ?? 0;
    const effectivePlanSlug = req.isAdmin
      ? 'pro_studio'
      : activeSub?.plan.slug ?? 'free_explorer';
    const effectivePlanName = req.isAdmin
      ? 'ผู้ดูแลระบบ (สิทธิ์เต็ม)'
      : activeSub?.plan.name ?? 'Free Explorer (ฟรี)';
    const hasRepoVaultAccess = Boolean(req.isAdmin || (activeSub && activeSub.plan.tierLevel >= 1));

    res.json({
      profile,
      isAdmin: Boolean(req.isAdmin),
      role: req.adminRole ?? null,
      subscription: activeSub
        ? {
            id: activeSub.subscription.id,
            planSlug: activeSub.plan.slug,
            planName: activeSub.plan.name,
            tierLevel: activeSub.plan.tierLevel,
            priceThb: activeSub.plan.priceThb,
            provider: activeSub.subscription.provider,
            status: activeSub.subscription.status,
            currentPeriodEnd: activeSub.subscription.currentPeriodEnd,
            cancelAtPeriodEnd: activeSub.subscription.cancelAtPeriodEnd,
            graceUntil: activeSub.subscription.graceUntil,
          }
        : null,
      effectiveTierLevel,
      effectivePlanSlug,
      effectivePlanName,
      hasRepoVaultAccess,
      savedProductIds: savedRows.map((s) => s.productId),
      trials: userTrials,
      downloads: userDownloads,
      orders: userOrders,
      slips: userSlips.map((s) => ({ ...s, planName: s.planName || 'แพ็กเกจสมาชิก' })),
      stripeConfigured: isStripeConfigured(),
    });
  } catch (err) {
    console.error('GET /api/me error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลบัญชีได้' });
  }
});

const profileUpdateSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  bio: z.string().max(300).optional(),
  preferredTools: z.array(z.string().max(40)).max(12).optional(),
});

app.patch('/api/me/profile', requireAuth, async (req: AuthRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'ข้อมูลโปรไฟล์ไม่ถูกต้อง' });
    return;
  }
  try {
    const [updated] = await db
      .update(profiles)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(profiles.id, req.profileId!))
      .returning();
    res.json({ profile: updated });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตโปรไฟล์ได้' });
  }
});

// Toggle save/bookmark product
app.post('/api/products/:id/save', requireAuth, async (req: AuthRequest, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'รหัสทักษะไม่ถูกต้อง' });
    return;
  }
  try {
    const profileId = req.profileId!;
    const existing = await db
      .select()
      .from(savedProducts)
      .where(and(eq(savedProducts.profileId, profileId), eq(savedProducts.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      await db
        .delete(savedProducts)
        .where(and(eq(savedProducts.profileId, profileId), eq(savedProducts.productId, productId)));
      res.json({ saved: false });
      return;
    }

    await db.insert(savedProducts).values({ profileId, productId });
    res.json({ saved: true });
  } catch (err) {
    console.error('Save toggle error:', err);
    res.status(500).json({ error: 'ไม่สามารถบันทึกทักษะได้' });
  }
});

// Activate per-product free trial (server-enforced unique per user + product)
app.post('/api/trials/start', requireAuth, async (req: AuthRequest, res) => {
  const productId = Number(req.body?.productId);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'รหัสทักษะไม่ถูกต้อง' });
    return;
  }

  try {
    const profileId = req.profileId!;
    const [trialConfig] = await db
      .select()
      .from(trials)
      .where(eq(trials.productId, productId))
      .limit(1);

    if (!trialConfig || !trialConfig.enabled) {
      res.status(400).json({ error: 'เปิดให้ทดลองฟรีเฉพาะ Skills Map เท่านั้น ทักษะนี้ต้องใช้สมาชิก' });
      return;
    }

    const existing = await db
      .select()
      .from(trialUsage)
      .where(and(eq(trialUsage.profileId, profileId), eq(trialUsage.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({
        error:
          existing[0].status === 'active'
            ? 'บัญชีของคุณมีสิทธิ์ทดลองใช้ทักษะนี้อยู่แล้ว'
            : 'บัญชีนี้ได้ใช้สิทธิ์ทดลองฟรีสำหรับทักษะนี้ไปแล้ว',
        trial: existing[0],
      });
      return;
    }

    const expiresAt = new Date(Date.now() + trialConfig.durationDays * 24 * 60 * 60 * 1000);
    const [usage] = await db
      .insert(trialUsage)
      .values({
        profileId,
        productId,
        expiresAt,
        downloadsUsed: 0,
        downloadLimit: trialConfig.downloadAllowance,
        status: 'active',
      })
      .returning();

    res.status(201).json({ trial: usage });
  } catch (err) {
    console.error('Start trial error:', err);
    res.status(500).json({ error: 'ไม่สามารถเปิดใช้งานสิทธิ์ทดลองฟรีได้' });
  }
});

// Request time-limited signed download URL
app.post('/api/downloads/request', requireAuth, async (req: AuthRequest, res) => {
  const productId = Number(req.body?.productId);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'รหัสทักษะไม่ถูกต้อง' });
    return;
  }

  try {
    const profileId = req.profileId!;
    const access = await checkProductDownloadAccess(profileId, productId, Boolean(req.isAdmin));
    if (!access.allowed) {
      res.status(403).json({ error: access.reason || 'ไม่มีสิทธิ์ดาวน์โหลดทักษะนี้' });
      return;
    }

    const versionRows = await db
      .select()
      .from(productVersions)
      .where(eq(productVersions.productId, productId))
      .orderBy(desc(productVersions.releasedAt));

    const latestVersion = versionRows.find((v) => v.isLatest) ?? versionRows[0];
    if (!latestVersion) {
      res.status(404).json({ error: 'ยังไม่มีไฟล์แพ็กเกจเวอร์ชันที่เผยแพร่' });
      return;
    }

    const { token, expiresAt } = createDownloadToken({
      profileId,
      productId,
      versionId: latestVersion.id,
      accessSource: access.source,
    });

    res.json({
      downloadUrl: `/api/downloads/file?token=${encodeURIComponent(token)}`,
      fileName: latestVersion.packageFileName,
      version: latestVersion.version,
      accessSource: access.source,
      expiresAt,
    });
  } catch (err) {
    console.error('Download request error:', err);
    res.status(500).json({ error: 'ไม่สามารถอนุมัติลิงก์ดาวน์โหลดได้' });
  }
});

// Execute signed download (verifies HMAC token, increments trial usage atomically, records history)
app.get('/api/downloads/file', async (req, res) => {
  const token = String(req.query.token || '');
  const payload = verifyDownloadToken(token);
  if (!payload) {
    res.status(403).json({ error: 'ลิงก์ดาวน์โหลดไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอรับลิงก์ใหม่จากหน้า My Studio' });
    return;
  }

  try {
    const [product] = await db.select().from(products).where(eq(products.id, payload.productId)).limit(1);
    const [version] = await db
      .select()
      .from(productVersions)
      .where(eq(productVersions.id, payload.versionId))
      .limit(1);
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, payload.profileId)).limit(1);

    if (!product || !version || !profile) {
      res.status(404).json({ error: 'ไม่พบแพ็กเกจทักษะที่ร้องขอ' });
      return;
    }

    // Re-verify trial usage allowance at download time
    if (payload.accessSource === 'trial') {
      const [usage] = await db
        .select()
        .from(trialUsage)
        .where(
          and(
            eq(trialUsage.profileId, payload.profileId),
            eq(trialUsage.productId, payload.productId),
            eq(trialUsage.status, 'active'),
          ),
        )
        .limit(1);

      if (!usage || usage.expiresAt <= new Date() || usage.downloadsUsed >= usage.downloadLimit) {
        res.status(403).json({ error: 'สิทธิ์ดาวน์โหลดช่วงทดลองฟรีหมดอายุหรือใช้ครบแล้ว' });
        return;
      }

      await db
        .update(trialUsage)
        .set({ downloadsUsed: usage.downloadsUsed + 1 })
        .where(eq(trialUsage.id, usage.id));
    }

    await db.insert(downloads).values({
      profileId: payload.profileId,
      productId: payload.productId,
      versionId: payload.versionId,
      versionLabel: version.version,
      accessSource: payload.accessSource,
    });

    const zipBuffer = await buildSkillPackageZip({
      slug: product.slug,
      name: product.name,
      categoryLabel: product.categoryLabel,
      version: version.version,
      shortDescription: product.shortDescription,
      capabilities: product.capabilities,
      compatibleTools: product.compatibleTools,
      difficulty: product.difficulty,
      docs: product.docs,
      accessSource: payload.accessSource,
      downloadedByEmail: profile.email,
    });

    const safeFileName = version.packageFileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(zipBuffer);
  } catch (err) {
    console.error('Signed download error:', err);
    res.status(500).json({ error: 'ไม่สามารถส่งไฟล์แพ็กเกจได้' });
  }
});

// Stripe Checkout session creation (integration-ready; fails gracefully if keys are absent)
app.post('/api/billing/create-checkout-session', requireAuth, async (req: AuthRequest, res) => {
  const planSlug = String(req.body?.planSlug || '').trim();
  if (!planSlug || planSlug === 'free_explorer') {
    res.status(400).json({ error: 'กรุณาเลือกแพ็กเกจสมาชิกแบบรายเดือน' });
    return;
  }

  const [plan] = await db
    .select()
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.slug, planSlug))
    .limit(1);

  if (!plan || !plan.isActive) {
    res.status(404).json({ error: 'ไม่พบแพ็กเกจที่เลือก' });
    return;
  }

  const stripe = getStripeClient();
  if (!stripe) {
    res.status(503).json({
      configured: false,
      error:
        'ยังไม่ได้ตั้งค่าคีย์ Stripe บนเซิร์ฟเวอร์ กรุณาเพิ่ม STRIPE_SECRET_KEY และ STRIPE_WEBHOOK_SECRET เพื่อเปิดระบบชำระเงินรายเดือน',
    });
    return;
  }

  const priceId =
    plan.stripePriceId ||
    (planSlug === 'creator' ? process.env['STRIPE_PRICE_CREATOR'] : process.env['STRIPE_PRICE_PRO_STUDIO']) ||
    '';

  if (!priceId) {
    res.status(503).json({
      configured: false,
      error: `ยังไม่ได้ตั้งค่า Stripe Price ID สำหรับแพ็กเกจ ${plan.name} สามารถตั้งค่าได้ที่หน้า Admin → แพ็กเกจและราคา`,
    });
    return;
  }

  try {
    const appUrl = process.env['APP_URL'] || `${req.protocol}://${req.get('host')}`;
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, req.profileId!)).limit(1);

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer_email: profile.email || undefined,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/?view=studio&checkout=pending`,
      cancel_url: `${appUrl}/?view=pricing&checkout=canceled`,
      metadata: {
        profileId: String(profile.id),
        planId: String(plan.id),
        planSlug: plan.slug,
      },
    });

    await db.insert(orders).values({
      profileId: profile.id,
      planId: plan.id,
      provider: 'stripe',
      providerSessionId: session.id,
      amountThb: plan.priceThb,
      currency: 'THB',
      status: 'pending',
      paymentMethodLabel: 'Stripe Recurring Card',
    });

    res.json({ configured: true, url: session.url, sessionId: session.id });
  } catch (err) {
    console.error('Stripe checkout session error:', err);
    res.status(500).json({ error: 'ไม่สามารถสร้างเซสชันชำระเงิน Stripe ได้' });
  }
});

// ---------------------------------------------------------------------------
// 4. Bank QR Code + Payment Slip Upload (Approval strictly by Admin!)
// ---------------------------------------------------------------------------
const bankSlipSchema = z.object({
  planSlug: z.string().min(2).max(60),
  transferDate: z.string().max(40).default(''),
  transferTime: z.string().max(20).default(''),
  senderBank: z.string().min(1).max(80),
  referenceNote: z.string().max(300).default(''),
  slipImageData: z
    .string()
    .min(50)
    .max(2_200_000)
    .refine(
      (val) => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val),
      'รองรับเฉพาะไฟล์รูปสลิป JPG, PNG หรือ WebP ขนาดไม่เกิน 1.5MB',
    ),
});

app.post('/api/billing/bank-qr/submit', requireAuth, async (req: AuthRequest, res) => {
  const parsed = bankSlipSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'ข้อมูลสลิปโอนเงินไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง',
    });
    return;
  }

  const { planSlug, transferDate, transferTime, senderBank, referenceNote, slipImageData } = parsed.data;
  if (planSlug === 'free_explorer') {
    res.status(400).json({ error: 'กรุณาเลือกแพ็กเกจสมาชิกแบบชำระเงิน (Creator หรือ Pro Studio)' });
    return;
  }

  try {
    await ensureSeeded();
    const [plan] = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.slug, planSlug))
      .limit(1);

    if (!plan || !plan.isActive) {
      res.status(404).json({ error: 'ไม่พบแพ็กเกจที่เลือก' });
      return;
    }

    const [bank] = await db.select().from(bankSettings).limit(1);
    if (!bank || !bank.isConfigured) {
      res.status(503).json({
        error: 'ผู้ดูแลระบบยังไม่ได้ตั้งค่า QR Code ธนาคาร กรุณาติดต่อผู้ดูแลระบบก่อนโอนเงิน',
      });
      return;
    }

    const profileId = req.profileId!;
    const sessionRef = `bank_qr_${profileId}_${Date.now()}`;

    const [order] = await db
      .insert(orders)
      .values({
        profileId,
        planId: plan.id,
        provider: 'bank_qr',
        providerSessionId: sessionRef,
        amountThb: plan.priceThb,
        currency: 'THB',
        status: 'awaiting_verification',
        paymentMethodLabel: 'โอนเงิน QR ธนาคาร (รอตรวจสลิป)',
      })
      .returning();

    const [slip] = await db
      .insert(paymentSlips)
      .values({
        profileId,
        orderId: order.id,
        planId: plan.id,
        amountThb: plan.priceThb,
        transferDate: transferDate.trim(),
        transferTime: transferTime.trim(),
        senderBank: senderBank.trim(),
        referenceNote: referenceNote.trim(),
        slipImageData,
        status: 'pending',
        adminNote: '',
      })
      .returning();

    res.status(201).json({
      ok: true,
      message: 'ส่งสลิปโอนเงินเรียบร้อยแล้ว ระบบจะเปิดสิทธิ์สมาชิกหลังจากผู้ดูแลตรวจสอบและอนุมัติ',
      slip: {
        id: slip.id,
        orderId: slip.orderId,
        planId: slip.planId,
        planName: plan.name,
        amountThb: slip.amountThb,
        status: slip.status,
        createdAt: slip.createdAt,
      },
    });
  } catch (err) {
    console.error('Bank QR submit error:', err);
    res.status(500).json({ error: 'ไม่สามารถบันทึกสลิปโอนเงินได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

// Cancel active subscription (supports both bank_qr and Stripe)
app.post('/api/billing/cancel', requireAuth, async (req: AuthRequest, res) => {
  const activeSub = await getActiveSubscriptionForProfile(req.profileId!);
  if (!activeSub) {
    res.status(404).json({ error: 'ไม่พบการสมัครสมาชิกรายเดือนที่เปิดใช้งานอยู่ในบัญชีนี้' });
    return;
  }

  try {
    if (activeSub.subscription.provider === 'stripe' && activeSub.subscription.providerSubscriptionId) {
      const stripe = getStripeClient();
      if (!stripe) {
        res.status(503).json({ error: 'ยังไม่ได้ตั้งค่าคีย์ Stripe บนเซิร์ฟเวอร์' });
        return;
      }
      await stripe.subscriptions.update(activeSub.subscription.providerSubscriptionId, {
        cancel_at_period_end: true,
      });
    }

    await db
      .update(subscriptions)
      .set({ cancelAtPeriodEnd: true, updatedAt: new Date() })
      .where(eq(subscriptions.id, activeSub.subscription.id));

    res.json({ ok: true, cancelAtPeriodEnd: true });
  } catch (err) {
    console.error('Subscription cancellation error:', err);
    res.status(500).json({ error: 'ไม่สามารถยกเลิกการต่ออายุสมาชิกได้ในขณะนี้' });
  }
});

// ---------------------------------------------------------------------------
// 5. Locked GitHub Repositories Vault (Subscribers / Admins ONLY)
// ---------------------------------------------------------------------------
app.get('/api/studio/repos', requireAuth, async (req: AuthRequest, res) => {
  try {
    const activeSub = await getActiveSubscriptionForProfile(req.profileId!);
    const unlocked = Boolean(req.isAdmin || (activeSub && activeSub.plan.tierLevel >= 1));

    if (!unlocked) {
      res.status(403).json({
        unlocked: false,
        error: 'คลัง GitHub Repositories และลิงก์ดาวน์โหลด/แชร์ สงวนสิทธิ์เฉพาะสมาชิก Creator หรือ Pro Studio ที่ได้รับการอนุมัติแล้วเท่านั้น',
      });
      return;
    }

    res.json({
      unlocked: true,
      repos: STUDIO_REPOS_SECURE,
      allCloneScript: [
        'mkdir ai-video-studio-repos; cd ai-video-studio-repos',
        ...STUDIO_REPOS_SECURE.map((r) => r.cloneCommand),
      ].join('\n'),
    });
  } catch (err) {
    console.error('GET /api/studio/repos error:', err);
    res.status(500).json({ error: 'ไม่สามารถตรวจสอบสิทธิ์คลัง GitHub Repositories ได้' });
  }
});

app.post('/api/studio/repos/download-token', requireAuth, async (req: AuthRequest, res) => {
  try {
    const activeSub = await getActiveSubscriptionForProfile(req.profileId!);
    const unlocked = Boolean(req.isAdmin || (activeSub && activeSub.plan.tierLevel >= 1));
    if (!unlocked) {
      res.status(403).json({
        error: 'ไม่สามารถดาวน์โหลดรายการ GitHub Repositories ได้ กรุณาสมัครสมาชิกและรอการอนุมัติสลิปก่อน',
      });
      return;
    }

    const [profile] = await db.select().from(profiles).where(eq(profiles.id, req.profileId!)).limit(1);
    const { token, expiresAt } = createRepoBundleToken(req.profileId!, profile?.email || 'member');
    res.json({
      downloadUrl: `/api/studio/repos/download?token=${encodeURIComponent(token)}`,
      fileName: 'develop-sitez-11-github-repos.md',
      expiresAt,
    });
  } catch (err) {
    console.error('Repo bundle token error:', err);
    res.status(500).json({ error: 'ไม่สามารถสร้างลิงก์ดาวน์โหลดรายการ Repository ได้' });
  }
});

app.get('/api/studio/repos/download', async (req, res) => {
  const token = String(req.query.token || '');
  const payload = verifyRepoBundleToken(token);
  if (!payload) {
    res.status(403).json({ error: 'ลิงก์ดาวน์โหลดไม่ถูกต้องหรือหมดอายุแล้ว กรุณากดดาวน์โหลดใหม่อีกครั้ง' });
    return;
  }

  const content = buildRepoBundleMarkdown(payload.email);
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="develop-sitez-11-github-repos.md"');
  res.setHeader('Cache-Control', 'private, no-store');
  res.send(content);
});

// Admin routes
app.use('/api/admin', adminRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// 4. Vite Dev Middleware / Production Static Assets
// ---------------------------------------------------------------------------
async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`develop sitez - ai dea for u server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
