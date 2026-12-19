import { and, desc, eq, gt } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  entitlements,
  products,
  subscriptionPlans,
  subscriptions,
  trialUsage,
} from '../db/schema.ts';

export interface EffectiveAccess {
  allowed: boolean;
  source: 'admin' | 'subscription' | 'trial' | 'free' | 'none';
  reason?: string;
  trialUsageId?: number;
  downloadsRemaining?: number;
}

export async function getActiveSubscriptionForProfile(profileId: number) {
  const rows = await db
    .select({
      subscription: subscriptions,
      plan: subscriptionPlans,
    })
    .from(subscriptions)
    .innerJoin(subscriptionPlans, eq(subscriptions.planId, subscriptionPlans.id))
    .where(eq(subscriptions.profileId, profileId))
    .orderBy(desc(subscriptions.updatedAt));

  const now = Date.now();
  for (const row of rows) {
    const s = row.subscription;
    const statusActive = s.status === 'active' || s.status === 'trialing';
    const inPeriod = !s.currentPeriodEnd || s.currentPeriodEnd.getTime() > now;
    const inGrace = s.status === 'past_due' && s.graceUntil && s.graceUntil.getTime() > now;
    if ((statusActive && inPeriod) || inGrace) {
      return row;
    }
  }
  return null;
}

export async function syncSubscriptionEntitlements(profileId: number) {
  const activeSub = await getActiveSubscriptionForProfile(profileId);
  const allProducts = await db.select().from(products);

  // Deactivate previous subscription-sourced entitlements for this user
  await db
    .update(entitlements)
    .set({ active: false, updatedAt: new Date() })
    .where(and(eq(entitlements.profileId, profileId), eq(entitlements.source, 'subscription')));

  if (!activeSub) return;

  const tier = activeSub.plan.tierLevel;
  for (const prod of allProducts) {
    if (tier >= prod.requiredTierLevel) {
      await db
        .insert(entitlements)
        .values({
          profileId,
          productId: prod.id,
          source: 'subscription',
          accessLevel: 'full',
          expiresAt: activeSub.subscription.currentPeriodEnd ?? null,
          active: true,
        })
        .onConflictDoUpdate({
          target: [entitlements.profileId, entitlements.productId, entitlements.source],
          set: {
            accessLevel: 'full',
            expiresAt: activeSub.subscription.currentPeriodEnd ?? null,
            active: true,
            updatedAt: new Date(),
          },
        });
    }
  }
}

export async function checkProductDownloadAccess(
  profileId: number,
  productId: number,
  isAdmin: boolean,
): Promise<EffectiveAccess> {
  if (isAdmin) {
    return { allowed: true, source: 'admin' };
  }

  const [product] = await db.select().from(products).where(eq(products.id, productId)).limit(1);
  if (!product || product.visibility !== 'published') {
    return { allowed: false, source: 'none', reason: 'แพ็กเกจทักษะนี้ยังไม่เปิดให้ดาวน์โหลดในขณะนี้' };
  }

  if (product.requiredTierLevel <= 0) {
    return { allowed: true, source: 'free' };
  }

  // Check active verified subscription
  const activeSub = await getActiveSubscriptionForProfile(profileId);
  if (activeSub && activeSub.plan.tierLevel >= product.requiredTierLevel) {
    return { allowed: true, source: 'subscription' };
  }

  // Check explicit admin grant entitlement
  const now = new Date();
  const [grant] = await db
    .select()
    .from(entitlements)
    .where(
      and(
        eq(entitlements.profileId, profileId),
        eq(entitlements.productId, productId),
        eq(entitlements.source, 'admin_grant'),
        eq(entitlements.active, true),
      ),
    )
    .limit(1);

  if (grant && (!grant.expiresAt || grant.expiresAt > now)) {
    return { allowed: true, source: 'subscription' };
  }

  // Check active trial usage & download limit
  const [usage] = await db
    .select()
    .from(trialUsage)
    .where(
      and(
        eq(trialUsage.profileId, profileId),
        eq(trialUsage.productId, productId),
        eq(trialUsage.status, 'active'),
        gt(trialUsage.expiresAt, now),
      ),
    )
    .limit(1);

  if (usage) {
    const remaining = usage.downloadLimit - usage.downloadsUsed;
    if (remaining <= 0) {
      return {
        allowed: false,
        source: 'trial',
        trialUsageId: usage.id,
        downloadsRemaining: 0,
        reason: 'ใช้สิทธิ์ดาวน์โหลดช่วงทดลองฟรีครบแล้ว กรุณาสมัครสมาชิกเพื่อดาวน์โหลดต่อ',
      };
    }
    return {
      allowed: true,
      source: 'trial',
      trialUsageId: usage.id,
      downloadsRemaining: remaining,
    };
  }

  return {
    allowed: false,
    source: 'none',
    reason: 'ทดลองฟรีเปิดเฉพาะ Skills Map เท่านั้น กรุณาสมัครสมาชิก Creator หรือ Pro Studio เพื่อดาวน์โหลดทักษะนี้',
  };
}
