import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { adminRoles, profiles } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  profileId?: number;
  isAdmin?: boolean;
  adminRole?: string | null;
}

const DEFAULT_ADMIN_EMAIL = (process.env['ADMIN_EMAIL'] || '40dtrichgz@gmail.com').trim().toLowerCase();

export async function syncProfileAndRole(decoded: DecodedIdToken) {
  const uid = decoded.uid;
  const email = (decoded.email || '').trim().toLowerCase();
  const displayName = decoded.name || (email ? email.split('@')[0] : 'Creator');
  const avatarUrl = decoded.picture || '';

  const [profile] = await db
    .insert(profiles)
    .values({
      uid,
      email,
      displayName,
      avatarUrl,
    })
    .onConflictDoUpdate({
      target: profiles.uid,
      set: {
        email,
        avatarUrl: avatarUrl || undefined,
        updatedAt: new Date(),
      },
    })
    .returning();

  // Check if user email is an admin (and ensure initial owner email is seeded safely)
  let adminRow = email
    ? await db.select().from(adminRoles).where(eq(adminRoles.email, email)).limit(1).then((r) => r[0] ?? null)
    : null;

  if (!adminRow && email && email === DEFAULT_ADMIN_EMAIL && decoded.email_verified) {
    const [created] = await db
      .insert(adminRoles)
      .values({
        email,
        userUid: uid,
        role: 'super_admin',
        grantedBy: 'bootstrap',
      })
      .onConflictDoUpdate({
        target: adminRoles.email,
        set: { userUid: uid },
      })
      .returning();
    adminRow = created ?? null;
  } else if (adminRow && !adminRow.userUid && decoded.email_verified) {
    await db.update(adminRoles).set({ userUid: uid }).where(eq(adminRoles.id, adminRow.id));
  }

  return {
    profile,
    isAdmin: Boolean(adminRow),
    adminRole: adminRow?.role ?? null,
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'ไม่พบโทเคนการเข้าสู่ระบบ' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    const { profile, isAdmin, adminRole } = await syncProfileAndRole(decoded);
    req.profileId = profile.id;
    req.isAdmin = isAdmin;
    req.adminRole = adminRole;
    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({ error: 'เซสชันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่อีกครั้ง' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    const { profile, isAdmin, adminRole } = await syncProfileAndRole(decoded);
    req.profileId = profile.id;
    req.isAdmin = isAdmin;
    req.adminRole = adminRole;
  } catch {
    // Ignore optional auth failures
  }
  next();
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.isAdmin) {
      res.status(403).json({ error: 'ต้องใช้สิทธิ์ผู้ดูแลระบบเท่านั้น' });
      return;
    }
    next();
  });
};
