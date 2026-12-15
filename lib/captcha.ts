import crypto from "crypto";

const CAPTCHA_CHARSET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const CAPTCHA_LENGTH = 5;
const CAPTCHA_TTL_MS = 5 * 60 * 1000; // 5 minutes

// Track consumed nonces (nonce -> expiresAt) to prevent replay within TTL
const usedNonces = new Map<string, number>();

function getCaptchaSecret(): string {
  return (
    process.env.CAPTCHA_SECRET ||
    process.env.JWT_SECRET ||
    "chievo-portfolio-fallback-secret-key-32chars!"
  );
}

function pruneExpiredNonces(now: number) {
  if (usedNonces.size < 200) return;
  for (const [nonce, exp] of usedNonces.entries()) {
    if (now > exp) {
      usedNonces.delete(nonce);
    }
  }
}

function signChallenge(nonce: string, exp: number, normalizedCode: string): string {
  return crypto
    .createHmac("sha256", getCaptchaSecret())
    .update(`${nonce}.${exp}.${normalizedCode}`)
    .digest("hex");
}

function generateCode(): string {
  let code = "";
  for (let i = 0; i < CAPTCHA_LENGTH; i++) {
    code += CAPTCHA_CHARSET[crypto.randomInt(0, CAPTCHA_CHARSET.length)];
  }
  return code;
}

function buildCaptchaSvg(code: string): string {
  const width = 220;
  const height = 64;
  const palette = ["#F3F2EE", "#F4784E", "#E2DDD2", "#34D399"];

  // Subtle geometric grid lines
  const gridLines: string[] = [];
  for (let x = 20; x < width; x += 22) {
    gridLines.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="#F3F2EE" stroke-opacity="0.06" stroke-width="1"/>`
    );
  }
  for (let y = 16; y < height; y += 16) {
    gridLines.push(
      `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="#F3F2EE" stroke-opacity="0.06" stroke-width="1"/>`
    );
  }

  // Distraction curves
  const curves: string[] = [];
  for (let i = 0; i < 4; i++) {
    const x1 = crypto.randomInt(0, 35);
    const y1 = crypto.randomInt(8, height - 8);
    const cx = crypto.randomInt(60, width - 60);
    const cy = crypto.randomInt(4, height - 4);
    const x2 = crypto.randomInt(width - 35, width);
    const y2 = crypto.randomInt(8, height - 8);
    const stroke = i % 2 === 0 ? "#E85D2F" : "#9AA2AC";
    curves.push(
      `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-opacity="0.32" stroke-width="${
        1 + (i % 2) * 0.5
      }"/>`
    );
  }

  // Subtle noise dots
  const dots: string[] = [];
  for (let i = 0; i < 22; i++) {
    const cx = crypto.randomInt(6, width - 6);
    const cy = crypto.randomInt(6, height - 6);
    const r = (crypto.randomInt(8, 18) / 10).toFixed(1);
    const fill = palette[crypto.randomInt(0, palette.length)];
    dots.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" fill-opacity="0.28"/>`);
  }

  // Distorted characters
  const chars: string[] = [];
  const stepX = (width - 36) / code.length;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const x = Math.round(24 + i * stepX + crypto.randomInt(-3, 4));
    const y = Math.round(42 + crypto.randomInt(-6, 7));
    const rotate = crypto.randomInt(-18, 19);
    const fontSize = crypto.randomInt(26, 33);
    const color = palette[crypto.randomInt(0, palette.length)];
    chars.push(
      `<text x="${x}" y="${y}" fill="${color}" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="${fontSize}" font-weight="700" transform="rotate(${rotate} ${x} ${y})">${ch}</text>`
    );
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Security CAPTCHA image">`,
    `<rect width="100%" height="100%" rx="6" fill="#141619"/>`,
    ...gridLines,
    ...curves,
    ...chars,
    ...dots,
    `</svg>`,
  ].join("");
}

export interface CaptchaChallengeResponse {
  image: string;
  token: string;
  expiresAt: number;
}

export function generateCaptchaChallenge(): CaptchaChallengeResponse {
  const code = generateCode();
  const nonce = crypto.randomBytes(16).toString("hex");
  const exp = Date.now() + CAPTCHA_TTL_MS;

  const payload = Buffer.from(JSON.stringify({ nonce, exp })).toString("base64url");
  const signature = signChallenge(nonce, exp, code);
  const svg = buildCaptchaSvg(code);
  const image = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

  return {
    image,
    token: `${payload}.${signature}`,
    expiresAt: exp,
  };
}

export interface CaptchaVerificationResult {
  valid: boolean;
  error?: string;
}

export function verifyCaptchaChallenge(
  token: unknown,
  answer: unknown
): CaptchaVerificationResult {
  if (typeof token !== "string" || typeof answer !== "string" || !token || !answer.trim()) {
    return { valid: false, error: "Please complete the CAPTCHA verification." };
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, error: "Invalid CAPTCHA challenge. Please refresh and try again." };
  }

  const [payloadB64, providedSig] = parts;
  let parsed: { nonce?: unknown; exp?: unknown };
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    return { valid: false, error: "Invalid CAPTCHA challenge. Please refresh and try again." };
  }

  const { nonce, exp } = parsed;
  if (typeof nonce !== "string" || typeof exp !== "number") {
    return { valid: false, error: "Invalid CAPTCHA challenge. Please refresh and try again." };
  }

  const now = Date.now();
  pruneExpiredNonces(now);

  if (now > exp) {
    return { valid: false, error: "CAPTCHA expired. Please refresh and try again." };
  }

  if (usedNonces.has(nonce)) {
    return { valid: false, error: "CAPTCHA already used. Please refresh and try again." };
  }

  const normalizedAnswer = answer.trim().toUpperCase();
  const expectedSig = signChallenge(nonce, exp, normalizedAnswer);

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, error: "Incorrect CAPTCHA code. Please try again." };
  }

  usedNonces.set(nonce, exp);
  return { valid: true };
}
