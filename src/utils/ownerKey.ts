/**
 * Owner key: unlocks unlimited use on the owner's own devices.
 *
 * Only the SHA-256 of the key is stored here (the repository is public). The
 * key is 100 random bits, so the hash cannot be turned back into the key.
 * It is offered only in builds that opt in with EXPO_PUBLIC_PAIVATE_OWNER_KEY=1
 * (sideload APK / IPA). Never set that for a Google Play or App Store build:
 * both stores require their own billing to unlock paid features.
 */
export const OWNER_KEY_ENABLED: boolean =
  process.env.EXPO_PUBLIC_PAIVATE_OWNER_KEY === '1';

export const OWNER_KEY_SHA256 =
  'cbb7c5e032ea0af868921d8d190ed5ddc7bc91cee585ff87487fe1181dbe027a';

/**
 * Web app that compares a typed key with the owner's private sheet
 * (scripts/owner-key/Code.gs). It answers yes or no, so neither the key nor
 * a hash of it ships in the app or in this public repository.
 */
export const OWNER_KEY_CHECK_URL: string =
  process.env.EXPO_PUBLIC_PAIVATE_OWNER_KEY_URL ?? '';

export type OwnerKeyResult = 'ok' | 'wrong' | 'unavailable';

/** Only HTTPS Google Apps Script web apps are accepted as the checker. */
export function isOwnerKeyCheckUrl(url: string): boolean {
  return /^https:\/\/script\.google\.com\/(a\/macros\/[^/]+|macros)\/s\/[\w-]+\/exec$/.test(
    url
  );
}

export function parseOwnerKeyReply(body: string): OwnerKeyResult {
  try {
    const data: unknown = JSON.parse(body);
    if (typeof data === 'object' && data !== null && 'result' in data) {
      if (data.result === 'ok') return 'ok';
      if (data.result === 'wrong') return 'wrong';
    }
  } catch {
    // Not JSON: a Google sign-in or error page.
  }
  return 'unavailable';
}

const OWNER_KEY_LENGTH = 20;

/** Upper case, no separators; O, I and L are read as the digits they look like. */
export function normalizeOwnerKey(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}

const K: readonly number[] = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

const rotr = (x: number, n: number): number => (x >>> n) | (x << (32 - n));

/** SHA-256 of an ASCII string as lower-case hex (avoids a native dependency). */
export function sha256Hex(ascii: string): string {
  const bytes = Array.from(ascii, (c) => c.charCodeAt(0) & 0xff);
  const bitLength = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let shift = 56; shift >= 0; shift -= 8) {
    bytes.push(Math.floor(bitLength / 2 ** shift) & 0xff);
  }

  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
  ];
  const w = new Array<number>(64).fill(0);
  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      const p = offset + i * 4;
      w[i] =
        (bytes[p] << 24) |
        (bytes[p + 1] << 16) |
        (bytes[p + 2] << 8) |
        bytes[p + 3];
    }
    for (let i = 16; i < 64; i += 1) {
      const a = w[i - 15];
      const b = w[i - 2];
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3);
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const t1 = (hh + s1 + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const t2 = (s0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, hh].forEach((v, i) => {
      h[i] = (h[i] + v) | 0;
    });
  }
  return h.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

export function isOwnerKey(
  input: string,
  expectedHash: string = OWNER_KEY_SHA256
): boolean {
  const key = normalizeOwnerKey(input);
  return key.length === OWNER_KEY_LENGTH && sha256Hex(key) === expectedHash;
}
