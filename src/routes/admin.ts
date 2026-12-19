import { Router } from 'express';
import { count, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.ts';
import {
  announcements,
  bankSettings,
  downloads,
  faqs,
  orders,
  paymentSlips,
  productCategories,
  products,
  productVersions,
  profiles,
  showcaseItems,
  subscriptionPlans,
  subscriptions,
  trials,
  trialUsage,
} from '../db/schema.ts';
import { requireAdmin, type AuthRequest } from '../middleware/auth.ts';
import { ensureSeeded } from '../db/seed.ts';
import { syncSubscriptionEntitlements } from '../lib/entitlements.ts';

export const adminRouter = Router();

adminRouter.use(requireAdmin);

function isSafeUrl(val: string): boolean {
  if (!val) return true;
  if (val.startsWith('/')) return true;
  try {
    const u = new URL(val);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

const productBodySchema = z.object({
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  numberCode: z.string().min(1).max(10).default('07'),
  name: z.string().min(2).max(120),
  categorySlug: z.string().min(2).max(80),
  categoryLabel: z.string().min(2).max(80),
  shortDescription: z.string().min(10).max(500),
  coverImage: z.string().max(400).refine(isSafeUrl, 'Invalid image URL'),
  demoVideoUrl: z.string().max(400).refine(isSafeUrl, 'Invalid video URL').optional().default(''),
  capabilities: z.array(z.string().min(1).max(200)).default([]),
  compatibleTools: z.array(z.string().min(1).max(80)).default([]),
  difficulty: z.enum(['เริ่มต้น', 'ปานกลาง', 'ขั้นสูง', 'Beginner', 'Intermediate', 'Advanced']).default('ปานกลาง'),
  requiredPlanSlug: z.string().min(2).max(60).default('creator'),
  requiredTierLevel: z.number().int().min(0).max(5).default(1),
  tags: z.array(z.string()).default([]),
  relatedSlugs: z.array(z.string()).default([]),
  mapX: z.number().int().min(5).max(95).default(50),
  mapY: z.number().int().min(5).max(95).default(50),
  isFeatured: z.boolean().default(false),
  featuredOrder: z.number().int().min(0).max(100).default(0),
  visibility: z.enum(['published', 'draft', 'archived']).default('published'),
  isDraftDocumentation: z.boolean().default(true),
  docs: z.object({
    overview: z.string().default(''),
    whatYouCanCreate: z.array(z.string()).default([]),
    workflowSteps: z.array(z.object({ step: z.string(), title: z.string(), detail: z.string() })).default([]),
    installationRequirements: z.array(z.string()).default([]),
    systemRequirements: z.array(z.string()).default([]),
    limitations: z.array(z.string()).default([]),
    faq: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
    license: z.string().default('Single-creator internal license.'),
    draftNotice: z.string().default('Draft documentation editable in Admin.'),
  }).optional(),
  trial: z.object({
    enabled: z.boolean(),
    durationDays: z.number().int().min(1).max(90),
    accessLevel: z.string().min(2).max(40),
    downloadAllowance: z.number().int().min(0).max(20),
    label: z.string().min(2).max(80),
    summary: z.string().max(300).default(''),
  }).optional(),
});

// Real database analytics
adminRouter.get('/analytics', async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const [{ total: totalUsers }] = await db.select({ total: count() }).from(profiles);
    const [{ total: activeSubs }] = await db
      .select({ total: count() })
      .from(subscriptions)
      .where(sql`${subscriptions.status} IN ('active', 'trialing')`);
    const [{ total: totalDownloads }] = await db.select({ total: count() }).from(downloads);
    const [{ total: totalTrials }] = await db.select({ total: count() }).from(trialUsage);
    const [{ total: convertedTrials }] = await db
      .select({ total: count() })
      .from(trialUsage)
      .where(eq(trialUsage.status, 'converted'));

    const mrrRows = await db
      .select({ mrr: sql<number>`COALESCE(SUM(${subscriptionPlans.priceThb}), 0)` })
      .from(subscriptions)
      .innerJoin(subscriptionPlans, eq(subscriptions.planId, subscriptionPlans.id))
      .where(sql`${subscriptions.status} IN ('active')`);

    const popularProducts = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        categoryLabel: products.categoryLabel,
        downloadCount: sql<number>`COUNT(${downloads.id})`,
        trialCount: sql<number>`(SELECT COUNT(*) FROM trial_usage tu WHERE tu.product_id = ${products.id})`,
      })
      .from(products)
      .leftJoin(downloads, eq(downloads.productId, products.id))
      .groupBy(products.id)
      .orderBy(desc(sql`COUNT(${downloads.id})`), products.featuredOrder);

    const recentOrders = await db
      .select({
        id: orders.id,
        amountThb: orders.amountThb,
        currency: orders.currency,
        status: orders.status,
        provider: orders.provider,
        createdAt: orders.createdAt,
        userEmail: profiles.email,
        planName: subscriptionPlans.name,
      })
      .from(orders)
      .innerJoin(profiles, eq(orders.profileId, profiles.id))
      .leftJoin(subscriptionPlans, eq(orders.planId, subscriptionPlans.id))
      .orderBy(desc(orders.createdAt))
      .limit(15);

    res.json({
      metrics: {
        totalUsers: Number(totalUsers),
        activeSubscriptions: Number(activeSubs),
        monthlyRecurringRevenueThb: Number(mrrRows[0]?.mrr ?? 0),
        totalDownloads: Number(totalDownloads),
        totalTrials: Number(totalTrials),
        trialConversionRate: Number(totalTrials) > 0 ? Math.round((Number(convertedTrials) / Number(totalTrials)) * 100) : 0,
      },
      popularProducts: popularProducts.map((p) => ({
        ...p,
        downloadCount: Number(p.downloadCount),
        trialCount: Number(p.trialCount),
      })),
      recentOrders,
    });
  } catch (err) {
    console.error('Admin analytics error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลวิเคราะห์ได้' });
  }
});

// List all products (including drafts and archived)
adminRouter.get('/products', async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const prods = await db.select().from(products).orderBy(products.featuredOrder, desc(products.createdAt));
    const trialRows = await db.select().from(trials);
    const versionRows = await db.select().from(productVersions).orderBy(desc(productVersions.releasedAt));

    const enriched = prods.map((p) => ({
      ...p,
      trial: trialRows.find((t) => t.productId === p.id) ?? null,
      versions: versionRows.filter((v) => v.productId === p.id),
    }));
    res.json({ products: enriched });
  } catch (err) {
    console.error('Admin list products error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดรายการทักษะได้' });
  }
});

// Create product
adminRouter.post('/products', async (req: AuthRequest, res) => {
  const parsed = productBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'ข้อมูลทักษะไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง', details: parsed.error.flatten() });
    return;
  }

  try {
    const data = parsed.data;
    const [created] = await db
      .insert(products)
      .values({
        slug: data.slug,
        numberCode: data.numberCode,
        name: data.name,
        categorySlug: data.categorySlug,
        categoryLabel: data.categoryLabel,
        shortDescription: data.shortDescription,
        coverImage: data.coverImage,
        demoVideoUrl: data.demoVideoUrl,
        capabilities: data.capabilities,
        compatibleTools: data.compatibleTools,
        difficulty: data.difficulty,
        requiredPlanSlug: data.requiredPlanSlug,
        requiredTierLevel: data.requiredTierLevel,
        tags: data.tags,
        relatedSlugs: data.relatedSlugs,
        mapX: data.mapX,
        mapY: data.mapY,
        isFeatured: data.isFeatured,
        featuredOrder: data.featuredOrder,
        visibility: data.visibility,
        isDraftDocumentation: data.isDraftDocumentation,
        docs: data.docs ?? {
          overview: data.shortDescription,
          whatYouCanCreate: [],
          workflowSteps: [],
          installationRequirements: [],
          systemRequirements: [],
          limitations: [],
          faq: [],
          license: 'Single-creator license.',
          draftNotice: 'Draft documentation.',
        },
      })
      .returning();

    if (data.trial) {
      await db.insert(trials).values({ productId: created.id, ...data.trial });
    } else {
      await db.insert(trials).values({
        productId: created.id,
        enabled: false,
        durationDays: 7,
        accessLevel: 'workflow_preview',
        downloadAllowance: 0,
        label: 'ต้องใช้สมาชิก (ทดลองฟรีเฉพาะ Skills Map)',
        summary: 'เปิดให้ทดลองฟรีเฉพาะทักษะ Skills Map เท่านั้น',
      });
    }

    await db.insert(productVersions).values({
      productId: created.id,
      version: '1.0.0',
      changelog: 'Initial release.',
      packageFileName: `${created.slug}.zip`,
      packageSizeLabel: 'Bundle ZIP',
      isLatest: true,
    });

    res.status(201).json({ product: created });
  } catch (err) {
    console.error('Admin create product error:', err);
    res.status(500).json({ error: 'ไม่สามารถสร้างทักษะได้ กรุณาตรวจสอบว่า slug ไม่ซ้ำ' });
  }
});

// Update product & trial config
adminRouter.patch('/products/:id', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'รหัสทักษะไม่ถูกต้อง' });
    return;
  }

  const partialSchema = productBodySchema.partial();
  const parsed = partialSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'ข้อมูลอัปเดตทักษะไม่ถูกต้อง' });
    return;
  }

  try {
    const { trial, ...fields } = parsed.data;
    if (Object.keys(fields).length > 0) {
      await db
        .update(products)
        .set({ ...fields, updatedAt: new Date() })
        .where(eq(products.id, id));
    }

    if (trial) {
      await db
        .insert(trials)
        .values({ productId: id, ...trial })
        .onConflictDoUpdate({
          target: trials.productId,
          set: { ...trial, updatedAt: new Date() },
        });
    }

    const [updated] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    res.json({ product: updated });
  } catch (err) {
    console.error('Admin update product error:', err);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตทักษะได้' });
  }
});

// Archive product (safe delete)
adminRouter.delete('/products/:id', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'รหัสทักษะไม่ถูกต้อง' });
    return;
  }
  try {
    await db.update(products).set({ visibility: 'archived', isFeatured: false, updatedAt: new Date() }).where(eq(products.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Admin archive product error:', err);
    res.status(500).json({ error: 'ไม่สามารถจัดเก็บทักษะได้' });
  }
});

// Add new version for a product
const versionSchema = z.object({
  version: z.string().min(1).max(40),
  changelog: z.string().max(1000).default(''),
  packageFileName: z.string().min(3).max(160).regex(/^[a-zA-Z0-9._-]+$/),
  packageSizeLabel: z.string().max(40).default('Draft Starter ZIP'),
});

adminRouter.post('/products/:id/versions', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  const parsed = versionSchema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: 'ข้อมูลเวอร์ชันไม่ถูกต้อง' });
    return;
  }
  try {
    await db.update(productVersions).set({ isLatest: false }).where(eq(productVersions.productId, id));
    const [created] = await db
      .insert(productVersions)
      .values({ productId: id, ...parsed.data, isLatest: true })
      .returning();
    res.status(201).json({ version: created });
  } catch (err) {
    console.error('Admin add version error:', err);
    res.status(500).json({ error: 'ไม่สามารถเพิ่มเวอร์ชันได้' });
  }
});

// Manage plans & entitlements
const planPatchSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  tagline: z.string().max(240).optional(),
  priceThb: z.number().int().min(0).max(100000).optional(),
  stripePriceId: z.string().max(120).optional(),
  gracePeriodDays: z.number().int().min(0).max(30).optional(),
  downloadLimitPerMonth: z.number().int().min(0).max(1000).optional(),
  features: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

adminRouter.get('/plans', async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(subscriptionPlans).orderBy(subscriptionPlans.sortOrder);
    res.json({ plans: rows });
  } catch (err) {
    console.error('Admin list plans error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดแพ็กเกจสมาชิกได้' });
  }
});

adminRouter.patch('/plans/:id', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  const parsed = planPatchSchema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: 'ข้อมูลอัปเดตแพ็กเกจไม่ถูกต้อง' });
    return;
  }
  try {
    const [updated] = await db
      .update(subscriptionPlans)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(subscriptionPlans.id, id))
      .returning();
    res.json({ plan: updated });
  } catch (err) {
    console.error('Admin update plan error:', err);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตแพ็กเกจได้' });
  }
});

// Members, subscriptions & trial usage
adminRouter.get('/members', async (_req: AuthRequest, res) => {
  try {
    const members = await db
      .select({
        id: profiles.id,
        email: profiles.email,
        displayName: profiles.displayName,
        createdAt: profiles.createdAt,
      })
      .from(profiles)
      .orderBy(desc(profiles.createdAt))
      .limit(100);

    const subs = await db
      .select({
        id: subscriptions.id,
        profileId: subscriptions.profileId,
        planName: subscriptionPlans.name,
        status: subscriptions.status,
        currentPeriodEnd: subscriptions.currentPeriodEnd,
        cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
      })
      .from(subscriptions)
      .innerJoin(subscriptionPlans, eq(subscriptions.planId, subscriptionPlans.id));

    const trialsList = await db
      .select({
        id: trialUsage.id,
        profileId: trialUsage.profileId,
        userEmail: profiles.email,
        productName: products.name,
        startedAt: trialUsage.startedAt,
        expiresAt: trialUsage.expiresAt,
        downloadsUsed: trialUsage.downloadsUsed,
        downloadLimit: trialUsage.downloadLimit,
        status: trialUsage.status,
      })
      .from(trialUsage)
      .innerJoin(profiles, eq(trialUsage.profileId, profiles.id))
      .innerJoin(products, eq(trialUsage.productId, products.id))
      .orderBy(desc(trialUsage.startedAt))
      .limit(100);

    res.json({
      members: members.map((m) => ({
        ...m,
        subscription: subs.find((s) => s.profileId === m.id) ?? null,
      })),
      trials: trialsList,
    });
  } catch (err) {
    console.error('Admin members error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลสมาชิกได้' });
  }
});

// CMS: Showcase, FAQs, Announcements, Categories
adminRouter.get('/cms', async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const [showcase, faqRows, annRows, catRows] = await Promise.all([
      db.select().from(showcaseItems).orderBy(showcaseItems.sortOrder),
      db.select().from(faqs).orderBy(faqs.sortOrder),
      db.select().from(announcements).orderBy(desc(announcements.createdAt)),
      db.select().from(productCategories).orderBy(productCategories.sortOrder),
    ]);
    res.json({ showcase, faqs: faqRows, announcements: annRows, categories: catRows });
  } catch (err) {
    console.error('Admin CMS error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดเนื้อหา CMS ได้' });
  }
});

const faqSchema = z.object({
  question: z.string().min(4).max(300),
  answer: z.string().min(4).max(1200),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

adminRouter.post('/faqs', async (req: AuthRequest, res) => {
  const parsed = faqSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'ข้อมูลคำถามที่พบบ่อยไม่ถูกต้อง' });
    return;
  }
  const [created] = await db.insert(faqs).values(parsed.data).returning();
  res.status(201).json({ faq: created });
});

adminRouter.delete('/faqs/:id', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'รหัสคำถามไม่ถูกต้อง' });
    return;
  }
  await db.delete(faqs).where(eq(faqs.id, id));
  res.json({ ok: true });
});

const announcementSchema = z.object({
  title: z.string().min(2).max(120),
  message: z.string().min(4).max(400),
  isActive: z.boolean().default(true),
});

adminRouter.post('/announcements', async (req: AuthRequest, res) => {
  const parsed = announcementSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'ข้อมูลประกาศไม่ถูกต้อง' });
    return;
  }
  if (parsed.data.isActive) {
    await db.update(announcements).set({ isActive: false });
  }
  const [created] = await db.insert(announcements).values(parsed.data).returning();
  res.status(201).json({ announcement: created });
});

adminRouter.patch('/announcements/:id', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  const isActive = Boolean(req.body?.isActive);
  if (isActive) {
    await db.update(announcements).set({ isActive: false });
  }
  const [updated] = await db.update(announcements).set({ isActive }).where(eq(announcements.id, id)).returning();
  res.json({ announcement: updated });
});

// ---------------------------------------------------------------------------
// Thai Bank QR Settings & Payment Slip Verification (Admin Only)
// ---------------------------------------------------------------------------
function isSafeQrImage(val: string): boolean {
  if (!val) return true;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val)) return true;
  return isSafeUrl(val);
}

const bankSettingsSchema = z.object({
  bankName: z.string().min(1).max(120),
  accountName: z.string().min(1).max(120),
  accountNumber: z.string().max(60).default(''),
  promptpayId: z.string().max(60).default(''),
  qrImageData: z
    .string()
    .max(2_200_000)
    .refine(isSafeQrImage, 'รองรับเฉพาะไฟล์รูป JPG, PNG, WebP หรือ URL แบบ https ที่ปลอดภัย')
    .default(''),
  instructions: z.string().max(600).default(''),
});

adminRouter.get('/bank-settings', async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(bankSettings).limit(1);
    res.json({
      bankSettings: rows[0] ?? {
        bankName: '',
        accountName: '',
        accountNumber: '',
        promptpayId: '',
        qrImageData: '',
        instructions: '',
        isConfigured: false,
      },
    });
  } catch (err) {
    console.error('GET /api/admin/bank-settings error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลบัญชีธนาคาร QR ได้' });
  }
});

adminRouter.patch('/bank-settings', async (req: AuthRequest, res) => {
  const parsed = bankSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลบัญชีธนาคาร QR ไม่ถูกต้อง' });
    return;
  }

  try {
    await ensureSeeded();
    const data = parsed.data;
    const isConfigured = Boolean(
      data.bankName.trim() && data.accountName.trim() && (data.qrImageData.trim() || data.accountNumber.trim() || data.promptpayId.trim()),
    );
    const existing = await db.select().from(bankSettings).limit(1);

    let updated;
    if (existing.length === 0) {
      [updated] = await db
        .insert(bankSettings)
        .values({ ...data, isConfigured, updatedAt: new Date() })
        .returning();
    } else {
      [updated] = await db
        .update(bankSettings)
        .set({ ...data, isConfigured, updatedAt: new Date() })
        .where(eq(bankSettings.id, existing[0].id))
        .returning();
    }

    res.json({ bankSettings: updated });
  } catch (err) {
    console.error('PATCH /api/admin/bank-settings error:', err);
    res.status(500).json({ error: 'ไม่สามารถบันทึกข้อมูลบัญชีธนาคาร QR ได้' });
  }
});

adminRouter.get('/slips', async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select({
        id: paymentSlips.id,
        profileId: paymentSlips.profileId,
        orderId: paymentSlips.orderId,
        planId: paymentSlips.planId,
        planName: subscriptionPlans.name,
        amountThb: paymentSlips.amountThb,
        transferDate: paymentSlips.transferDate,
        transferTime: paymentSlips.transferTime,
        senderBank: paymentSlips.senderBank,
        referenceNote: paymentSlips.referenceNote,
        slipImageData: paymentSlips.slipImageData,
        status: paymentSlips.status,
        adminNote: paymentSlips.adminNote,
        reviewedBy: paymentSlips.reviewedBy,
        reviewedAt: paymentSlips.reviewedAt,
        createdAt: paymentSlips.createdAt,
        userEmail: profiles.email,
        userDisplayName: profiles.displayName,
      })
      .from(paymentSlips)
      .innerJoin(profiles, eq(paymentSlips.profileId, profiles.id))
      .leftJoin(subscriptionPlans, eq(paymentSlips.planId, subscriptionPlans.id))
      .orderBy(desc(paymentSlips.createdAt))
      .limit(100);

    res.json({
      slips: rows.map((r) => ({
        ...r,
        planName: r.planName || 'แพ็กเกจสมาชิก',
      })),
    });
  } catch (err) {
    console.error('GET /api/admin/slips error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดรายการสลิปโอนเงินได้' });
  }
});

const slipReviewSchema = z.object({
  action: z.enum(['approve', 'reject']),
  adminNote: z.string().max(400).optional().default(''),
});

adminRouter.post('/slips/:id/review', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  const parsed = slipReviewSchema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: 'ข้อมูลการตรวจสอบสลิปไม่ถูกต้อง' });
    return;
  }

  try {
    const [slip] = await db.select().from(paymentSlips).where(eq(paymentSlips.id, id)).limit(1);
    if (!slip) {
      res.status(404).json({ error: 'ไม่พบสลิปโอนเงินรายการนี้' });
      return;
    }

    const reviewer = req.user?.email || 'admin';
    const now = new Date();
    const note = parsed.data.adminNote.trim();

    if (parsed.data.action === 'approve') {
      const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const providerSubId = `bank_qr_slip_${slip.id}`;

      await db
        .update(paymentSlips)
        .set({
          status: 'approved',
          adminNote: note || 'ตรวจสอบสลิปถูกต้อง อนุมัติสิทธิ์ 30 วัน',
          reviewedBy: reviewer,
          reviewedAt: now,
        })
        .where(eq(paymentSlips.id, slip.id));

      await db
        .update(orders)
        .set({
          status: 'paid',
          paymentMethodLabel: 'โอนเงิน QR ธนาคาร (อนุมัติแล้ว)',
          updatedAt: now,
        })
        .where(eq(orders.id, slip.orderId));

      await db
        .insert(subscriptions)
        .values({
          profileId: slip.profileId,
          planId: slip.planId,
          provider: 'bank_qr',
          providerCustomerId: `profile_${slip.profileId}`,
          providerSubscriptionId: providerSubId,
          status: 'active',
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          cancelAtPeriodEnd: false,
        })
        .onConflictDoUpdate({
          target: subscriptions.providerSubscriptionId,
          set: {
            planId: slip.planId,
            status: 'active',
            currentPeriodStart: now,
            currentPeriodEnd: periodEnd,
            cancelAtPeriodEnd: false,
            updatedAt: now,
          },
        });

      await syncSubscriptionEntitlements(slip.profileId);

      res.json({ ok: true, status: 'approved', periodEnd: periodEnd.toISOString() });
      return;
    }

    await db
      .update(paymentSlips)
      .set({
        status: 'rejected',
        adminNote: note || 'สลิปไม่ถูกต้องหรือไม่พบยอดโอน กรุณาส่งใหม่อีกครั้ง',
        reviewedBy: reviewer,
        reviewedAt: now,
      })
      .where(eq(paymentSlips.id, slip.id));

    await db
      .update(orders)
      .set({
        status: 'failed',
        paymentMethodLabel: 'โอนเงิน QR ธนาคาร (ปฏิเสธสลิป)',
        updatedAt: now,
      })
      .where(eq(orders.id, slip.orderId));

    res.json({ ok: true, status: 'rejected' });
  } catch (err) {
    console.error('POST /api/admin/slips/:id/review error:', err);
    res.status(500).json({ error: 'ไม่สามารถบันทึกผลการตรวจสอบสลิปได้' });
  }
});

