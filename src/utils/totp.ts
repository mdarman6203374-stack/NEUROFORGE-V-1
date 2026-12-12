export type TotpAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-512';

export interface TotpAccountEntry {
  id: string;
  issuer: string;
  account: string;
  secret: string; // Normalized Base32 uppercase without spaces
  algorithm: TotpAlgorithm;
  digits: 6 | 8;
  period: number;
  createdAt: string;
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function normalizeBase32Secret(raw: string): string {
  return raw.replace(/[\s-]+/g, '').replace(/=+$/g, '').toUpperCase();
}

export function isValidBase32Secret(secret: string): boolean {
  const normalized = normalizeBase32Secret(secret);
  if (normalized.length < 16) return false;
  for (let i = 0; i < normalized.length; i++) {
    if (!BASE32_ALPHABET.includes(normalized[i])) {
      return false;
    }
  }
  return true;
}

export function base32ToBytes(secret: string): Uint8Array {
  const clean = normalizeBase32Secret(secret);
  let bits = 0;
  let value = 0;
  const output: number[] = [];

  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i]);
    if (idx === -1) {
      throw new Error('Invalid Base32 character in setup key.');
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return new Uint8Array(output);
}

function mapAlgorithm(algParam: string | null): TotpAlgorithm {
  const norm = (algParam || 'SHA1').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (norm === 'SHA256') return 'SHA-256';
  if (norm === 'SHA512') return 'SHA-512';
  return 'SHA-1';
}

export function parseTotpInput(
  rawInput: string,
  customIssuer = '',
  customAccount = ''
): Omit<TotpAccountEntry, 'id' | 'createdAt'> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Please paste a Base32 setup key or otpauth://totp/... URI.');
  }

  if (trimmed.toLowerCase().startsWith('otpauth://')) {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(trimmed);
    } catch {
      throw new Error('Invalid otpauth:// URI format.');
    }

    if (parsedUrl.hostname.toLowerCase() !== 'totp') {
      throw new Error('Only time-based (otpauth://totp/...) setup URIs are supported.');
    }

    const secretParam = parsedUrl.searchParams.get('secret') || '';
    const secret = normalizeBase32Secret(secretParam);
    if (!isValidBase32Secret(secret)) {
      throw new Error('The otpauth:// URI does not contain a valid Base32 secret key.');
    }

    const rawPath = decodeURIComponent(parsedUrl.pathname.replace(/^\/+/, ''));
    const colonIdx = rawPath.indexOf(':');
    const pathIssuer = colonIdx >= 0 ? rawPath.slice(0, colonIdx).trim() : '';
    const pathAccount = colonIdx >= 0 ? rawPath.slice(colonIdx + 1).trim() : rawPath.trim();

    const issuer =
      customIssuer.trim() ||
      (parsedUrl.searchParams.get('issuer') || '').trim() ||
      pathIssuer ||
      'Authenticator Key';
    const account = customAccount.trim() || pathAccount || 'Account';

    const digitsRaw = Number(parsedUrl.searchParams.get('digits') || '6');
    const digits: 6 | 8 = digitsRaw === 8 ? 8 : 6;
    const periodRaw = Number(parsedUrl.searchParams.get('period') || '30');
    const period =
      Number.isFinite(periodRaw) && periodRaw >= 10 && periodRaw <= 120
        ? Math.round(periodRaw)
        : 30;
    const algorithm = mapAlgorithm(parsedUrl.searchParams.get('algorithm'));

    return {
      issuer,
      account,
      secret,
      algorithm,
      digits,
      period
    };
  }

  const secret = normalizeBase32Secret(trimmed);
  if (!isValidBase32Secret(secret)) {
    throw new Error(
      'Invalid setup key. Paste a Base32 key (A–Z, 2–7, at least 16 chars) or an otpauth://totp/... URI.'
    );
  }

  return {
    issuer: customIssuer.trim() || '2FA Setup Key',
    account: customAccount.trim() || 'Local Browser Account',
    secret,
    algorithm: 'SHA-1',
    digits: 6,
    period: 30
  };
}

export async function generateTotpCode(
  entry: Pick<TotpAccountEntry, 'secret' | 'algorithm' | 'digits' | 'period'>,
  nowMs = Date.now()
): Promise<{ code: string; remainingSeconds: number; period: number }> {
  const period = entry.period || 30;
  const epochSeconds = Math.floor(nowMs / 1000);
  const counter = Math.floor(epochSeconds / period);
  const remainingSeconds = period - (epochSeconds % period);

  const counterBuf = new ArrayBuffer(8);
  const counterView = new DataView(counterBuf);
  const high = Math.floor(counter / 0x100000000);
  const low = counter >>> 0;
  counterView.setUint32(0, high, false);
  counterView.setUint32(4, low, false);

  const keyBytes = base32ToBytes(entry.secret);
  const rawKeyBuffer = new ArrayBuffer(keyBytes.byteLength);
  new Uint8Array(rawKeyBuffer).set(keyBytes);

  const cryptoKey = await window.crypto.subtle.importKey(
    'raw',
    rawKeyBuffer,
    { name: 'HMAC', hash: { name: entry.algorithm } },
    false,
    ['sign']
  );

  const hmacBuf = await window.crypto.subtle.sign('HMAC', cryptoKey, counterBuf);
  const hmac = new Uint8Array(hmacBuf);
  const offset = hmac[hmac.length - 1] & 0x0f;

  const binaryCode =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const mod = Math.pow(10, entry.digits);
  const otp = String(binaryCode % mod).padStart(entry.digits, '0');

  return {
    code: otp,
    remainingSeconds,
    period
  };
}
