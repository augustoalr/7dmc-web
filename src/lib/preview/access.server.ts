export const PREVIEW_ACCESS_COOKIE_NAME = '7dmc_preview_access';
export const PREVIEW_ACCESS_TTL_SECONDS = 60 * 60 * 24 * 7;

const TOKEN_VERSION = 'v1';
const TOKEN_SIGNING_PREFIX = '7dmc-preview-v1:';
const TOKEN_FORMAT_PATTERN = /^v1\.([0-9]+)\.([0-9a-f]{64})$/;
const CONTROL_CHARACTERS_PATTERN = /[\u0000-\u001f\u007f]/;
const PUBLIC_BRAND_IMAGE_PATTERN =
  /^\/images\/brand\/[a-zA-Z0-9_-]+\.(?:svg|png|jpe?g|webp)$/;
const SANITIZE_BASE_ORIGIN = 'https://7dmc.invalid';
const MAX_DECODE_ROUNDS = 3;

const textEncoder = new TextEncoder();

export function getPreviewAccessPassword(
  env: Readonly<Record<string, string | undefined>> = process.env,
): string | undefined {
  const raw = env.DEMO_ACCESS_PASSWORD;
  if (typeof raw !== 'string') {
    return undefined;
  }

  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function isPreviewAccessEnabled(
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  return getPreviewAccessPassword(env) !== undefined;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== b.byteLength) {
    return false;
  }

  let diff = 0;
  for (let index = 0; index < a.byteLength; index += 1) {
    diff |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }

  return diff === 0;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(hex)) {
    return null;
  }

  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    const parsed = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
    if (Number.isNaN(parsed)) {
      return null;
    }
    bytes[index] = parsed;
  }

  return bytes;
}

async function computeHmacSha256(
  secret: string,
  message: string,
): Promise<Uint8Array> {
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  const signatureBuffer = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    textEncoder.encode(message),
  );

  return new Uint8Array(signatureBuffer);
}

export async function verifyPreviewPassword(
  candidate: string,
  expectedPassword: string,
): Promise<boolean> {
  if (!expectedPassword) {
    return false;
  }

  const [candidateDigest, expectedDigest] = await Promise.all([
    globalThis.crypto.subtle.digest('SHA-256', textEncoder.encode(candidate)),
    globalThis.crypto.subtle.digest(
      'SHA-256',
      textEncoder.encode(expectedPassword),
    ),
  ]);

  return constantTimeEqual(
    new Uint8Array(candidateDigest),
    new Uint8Array(expectedDigest),
  );
}

export async function createPreviewAccessToken(
  password: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<string> {
  if (!password) {
    throw new Error('Preview access password is required.');
  }

  const expSeconds = Math.trunc(nowSeconds) + PREVIEW_ACCESS_TTL_SECONDS;
  const signatureBytes = await computeHmacSha256(
    password,
    `${TOKEN_SIGNING_PREFIX}${expSeconds}`,
  );

  return `${TOKEN_VERSION}.${expSeconds}.${bytesToHex(signatureBytes)}`;
}

export async function verifyPreviewAccessToken(
  token: string | undefined,
  password: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  if (!token || typeof token !== 'string' || !password) {
    return false;
  }

  const match = TOKEN_FORMAT_PATTERN.exec(token);
  if (!match) {
    return false;
  }

  const expSeconds = Number(match[1]);
  const signatureHex = match[2];
  if (
    !Number.isSafeInteger(expSeconds) ||
    expSeconds <= nowSeconds ||
    !signatureHex
  ) {
    return false;
  }

  const providedBytes = hexToBytes(signatureHex);
  if (!providedBytes || providedBytes.byteLength !== 32) {
    return false;
  }

  const expectedBytes = await computeHmacSha256(
    password,
    `${TOKEN_SIGNING_PREFIX}${expSeconds}`,
  );

  return constantTimeEqual(providedBytes, expectedBytes);
}

export function sanitizePreviewRedirectPath(
  raw: string | null | undefined,
): string {
  if (typeof raw !== 'string') {
    return '/';
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return '/';
  }

  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.includes('\\') ||
    CONTROL_CHARACTERS_PATTERN.test(trimmed)
  ) {
    return '/';
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed, SANITIZE_BASE_ORIGIN);
  } catch {
    return '/';
  }

  if (parsed.origin !== SANITIZE_BASE_ORIGIN) {
    return '/';
  }

  if (
    !parsed.pathname.startsWith('/') ||
    parsed.pathname.startsWith('//') ||
    parsed.pathname.includes('\\')
  ) {
    return '/';
  }

  const lowerPathname = parsed.pathname.toLowerCase();
  if (
    lowerPathname === '/preview-access' ||
    lowerPathname.startsWith('/preview-access/') ||
    lowerPathname === '/api' ||
    lowerPathname.startsWith('/api/')
  ) {
    return '/';
  }

  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

interface NormalizedPathResult {
  readonly failClosed: boolean;
  readonly normalized: string;
}

function normalizePosixPathForDoctorCheck(raw: string): NormalizedPathResult {
  let decoded = raw.trim();

  for (let round = 0; round < MAX_DECODE_ROUNDS; round += 1) {
    let nextDecoded: string;
    try {
      nextDecoded = decodeURIComponent(decoded);
    } catch {
      const lowered = decoded.replaceAll('\\', '/').toLowerCase();
      if (lowered.includes('doctors') || lowered.includes('/images/')) {
        return { failClosed: true, normalized: '' };
      }
      break;
    }

    if (nextDecoded === decoded) {
      break;
    }

    decoded = nextDecoded;
  }

  let pathCandidate = decoded.replaceAll('\\', '/');

  const queryIndex = pathCandidate.indexOf('?');
  if (queryIndex !== -1) {
    pathCandidate = pathCandidate.slice(0, queryIndex);
  }

  const hashIndex = pathCandidate.indexOf('#');
  if (hashIndex !== -1) {
    pathCandidate = pathCandidate.slice(0, hashIndex);
  }

  if (/^https?:\/\//i.test(pathCandidate)) {
    try {
      pathCandidate = new URL(pathCandidate).pathname;
    } catch {
      // Keep raw candidate for segment resolution below
    }
  }

  const collapsed = pathCandidate.replace(/\/+/g, '/');
  const resolvedSegments: string[] = [];

  for (const segment of collapsed.split('/')) {
    if (!segment || segment === '.') {
      continue;
    }

    if (segment === '..') {
      resolvedSegments.pop();
      continue;
    }

    resolvedSegments.push(segment);
  }

  const normalized = `/${resolvedSegments.join('/')}`.toLowerCase();
  return { failClosed: false, normalized };
}

function matchesDoctorPortraitPath(normalizedPath: string): boolean {
  return (
    normalizedPath === '/images/doctors' ||
    normalizedPath.startsWith('/images/doctors/')
  );
}

export function isDoctorPortraitImageRequest(
  pathname: string,
  imageUrlParams?: readonly string[],
): boolean {
  const normalizedPathname = normalizePosixPathForDoctorCheck(pathname);
  if (normalizedPathname.failClosed) {
    return true;
  }

  if (matchesDoctorPortraitPath(normalizedPathname.normalized)) {
    return true;
  }

  if (
    normalizedPathname.normalized === '/_next/image' &&
    imageUrlParams &&
    imageUrlParams.length > 0
  ) {
    for (const paramValue of imageUrlParams) {
      const normalizedParam = normalizePosixPathForDoctorCheck(paramValue);
      if (
        normalizedParam.failClosed ||
        matchesDoctorPortraitPath(normalizedParam.normalized)
      ) {
        return true;
      }
    }
  }

  return false;
}

function isStrictPublicBrandImagePath(candidate: string): boolean {
  if (
    candidate.includes('%') ||
    candidate.includes('..') ||
    candidate.includes('\\') ||
    candidate.includes('//')
  ) {
    return false;
  }

  return PUBLIC_BRAND_IMAGE_PATTERN.test(candidate);
}

export function isAllowedPublicBrandImageRequest(
  pathname: string,
  imageUrlParams?: readonly string[],
): boolean {
  if (isStrictPublicBrandImagePath(pathname)) {
    return true;
  }

  if (pathname === '/_next/image') {
    if (!imageUrlParams || imageUrlParams.length !== 1) {
      return false;
    }

    const candidate = imageUrlParams[0];
    return (
      typeof candidate === 'string' && isStrictPublicBrandImagePath(candidate)
    );
  }

  return false;
}
