import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminRoles,
  bankSettings,
  faqs,
  productAssets,
  productCategories,
  products,
  productVersions,
  showcaseItems,
  subscriptionPlans,
  trials,
} from './schema.ts';
import {
  SEED_CATEGORIES,
  SEED_FAQS,
  SEED_PLANS,
  SEED_PRODUCTS,
  SEED_SHOWCASE,
} from './seedData.ts';

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  const adminEmail = (process.env['ADMIN_EMAIL'] || '40dtrichgz@gmail.com').trim().toLowerCase();

  await db
    .insert(adminRoles)
    .values({
      email: adminEmail,
      role: 'super_admin',
      grantedBy: 'seed',
    })
    .onConflictDoNothing({ target: adminRoles.email });

  // Sync categories idempotently
  for (const cat of SEED_CATEGORIES) {
    await db
      .insert(productCategories)
      .values(cat)
      .onConflictDoUpdate({
        target: productCategories.slug,
        set: {
          name: cat.name,
          description: cat.description,
          sortOrder: cat.sortOrder,
        },
      });
  }

  // Sync subscription plans idempotently (preserving any configured Stripe Price ID if already set)
  for (const plan of SEED_PLANS) {
    const existing = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.slug, plan.slug))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(subscriptionPlans).values(plan);
    } else {
      await db
        .update(subscriptionPlans)
        .set({
          name: plan.name,
          tagline: plan.tagline,
          targetAudience: plan.targetAudience,
          billingInterval: plan.billingInterval,
          tierLevel: plan.tierLevel,
          features: plan.features,
          isHighlighted: plan.isHighlighted,
          sortOrder: plan.sortOrder,
          updatedAt: new Date(),
        })
        .where(eq(subscriptionPlans.id, existing[0].id));
    }
  }

  // Sync all products & enforce free trial strictly on skills-map
  for (const item of SEED_PRODUCTS) {
    const [upserted] = await db
      .insert(products)
      .values({
        slug: item.slug,
        numberCode: item.numberCode,
        name: item.name,
        categorySlug: item.categorySlug,
        categoryLabel: item.categoryLabel,
        shortDescription: item.shortDescription,
        coverImage: item.coverImage,
        demoVideoUrl: '',
        capabilities: item.capabilities,
        compatibleTools: item.compatibleTools,
        difficulty: item.difficulty,
        requiredPlanSlug: item.requiredPlanSlug,
        requiredTierLevel: item.requiredTierLevel,
        tags: item.tags,
        relatedSlugs: item.relatedSlugs,
        mapX: item.mapX,
        mapY: item.mapY,
        isFeatured: item.isFeatured,
        featuredOrder: item.featuredOrder,
        visibility: 'published',
        isDraftDocumentation: true,
        popularityCount: item.popularityCount,
        docs: item.docs,
      })
      .onConflictDoUpdate({
        target: products.slug,
        set: {
          numberCode: item.numberCode,
          name: item.name,
          categorySlug: item.categorySlug,
          categoryLabel: item.categoryLabel,
          shortDescription: item.shortDescription,
          coverImage: item.coverImage,
          capabilities: item.capabilities,
          compatibleTools: item.compatibleTools,
          difficulty: item.difficulty,
          requiredPlanSlug: item.requiredPlanSlug,
          requiredTierLevel: item.requiredTierLevel,
          tags: item.tags,
          relatedSlugs: item.relatedSlugs,
          mapX: item.mapX,
          mapY: item.mapY,
          isFeatured: item.isFeatured,
          featuredOrder: item.featuredOrder,
          docs: item.docs,
          updatedAt: new Date(),
        },
      })
      .returning();

    if (upserted) {
      // Ensure latest version exists
      const existingVer = await db
        .select()
        .from(productVersions)
        .where(eq(productVersions.productId, upserted.id))
        .limit(1);

      if (existingVer.length === 0) {
        await db.insert(productVersions).values({
          productId: upserted.id,
          version: item.version,
          changelog: item.changelog,
          packageFileName: item.packageFileName,
          packageSizeLabel: 'ชุดเริ่มต้น (Draft ZIP)',
          storageKey: '',
          isLatest: true,
        });
      }

      const existingAsset = await db
        .select()
        .from(productAssets)
        .where(eq(productAssets.productId, upserted.id))
        .limit(1);

      if (existingAsset.length === 0) {
        await db.insert(productAssets).values({
          productId: upserted.id,
          assetType: 'cover',
          title: `${item.name} ภาพปก`,
          url: item.coverImage,
          sortOrder: 0,
        });
      } else {
        await db
          .update(productAssets)
          .set({ url: item.coverImage, title: `${item.name} ภาพปก` })
          .where(eq(productAssets.id, existingAsset[0].id));
      }

      // Enforce trial rule: ONLY skills-map is enabled for free trial
      await db
        .insert(trials)
        .values({
          productId: upserted.id,
          enabled: item.trial.enabled,
          durationDays: item.trial.durationDays,
          accessLevel: item.trial.accessLevel,
          downloadAllowance: item.trial.downloadAllowance,
          label: item.trial.label,
          summary: item.trial.summary,
        })
        .onConflictDoUpdate({
          target: trials.productId,
          set: {
            enabled: item.trial.enabled,
            durationDays: item.trial.durationDays,
            accessLevel: item.trial.accessLevel,
            downloadAllowance: item.trial.downloadAllowance,
            label: item.trial.label,
            summary: item.trial.summary,
            updatedAt: new Date(),
          },
        });
    }
  }

  // Refresh showcase and FAQs to Thai copy cleanly
  await db.delete(showcaseItems);
  await db.insert(showcaseItems).values(SEED_SHOWCASE);

  await db.delete(faqs);
  await db.insert(faqs).values(SEED_FAQS);

  // Ensure a default Bank QR settings record exists (unconfigured until Admin uploads real QR)
  const existingBank = await db.select().from(bankSettings).limit(1);
  if (existingBank.length === 0) {
    await db.insert(bankSettings).values({
      bankName: '',
      accountName: '',
      accountNumber: '',
      promptpayId: '',
      qrImageData: '',
      instructions:
        'สแกน QR Code โอนเงินตามยอดแพ็กเกจ แล้วอัปโหลดรูปสลิปโอนเงิน ระบบจะเปิดสิทธิ์สมาชิกและปลดล็อกคลัง GitHub หลังจากผู้ดูแลตรวจสอบและอนุมัติแล้วเท่านั้น',
      isConfigured: false,
    });
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
