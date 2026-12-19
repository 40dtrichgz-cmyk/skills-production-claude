import crypto from 'crypto';

const ephemSecret = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return process.env['DOWNLOAD_SIGNING_SECRET']?.trim() || ephemSecret;
}

export interface DownloadTokenPayload {
  profileId: number;
  productId: number;
  versionId: number;
  accessSource: string;
  exp: number; // unix ms
}

export function createDownloadToken(payload: Omit<DownloadTokenPayload, 'exp'>, ttlMs = 10 * 60 * 1000): {
  token: string;
  expiresAt: string;
} {
  const exp = Date.now() + ttlMs;
  const full: DownloadTokenPayload = { ...payload, exp };
  const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyDownloadToken(token: string): DownloadTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as DownloadTokenPayload;
    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export interface RepoBundleTokenPayload {
  kind: 'repo_bundle';
  profileId: number;
  email: string;
  exp: number;
}

export function createRepoBundleToken(profileId: number, email: string, ttlMs = 10 * 60 * 1000): {
  token: string;
  expiresAt: string;
} {
  const exp = Date.now() + ttlMs;
  const full: RepoBundleTokenPayload = { kind: 'repo_bundle', profileId, email, exp };
  const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyRepoBundleToken(token: string): RepoBundleTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as RepoBundleTokenPayload;
    if (payload.kind !== 'repo_bundle' || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

