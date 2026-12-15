import crypto from "crypto";

const CAPTCHA_CHARSET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const CAPTCHA_LENGTH = 5;
const CAPTCHA_TTL_MS = 5 * 60 * 1000; // 5 minutes

export type CaptchaTheme = "light" | "dark";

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

function buildCaptchaSvg(code: string, theme: CaptchaTheme = "light"): string {
  const width = 200;
  const height = 52;

  const isDark = theme === "dark";
  const bg = isDark ? "#20242A" : "#ECE8DF";
  const primaryInk = isDark ? "#F3F2EE" : "#141619";
  const secondaryInk = isDark ? "#C7CCD1" : "#373D45";
  const accentInk = isDark ? "#F4784E" : "#A3320F";
  const lineNeutral = isDark ? "#626A75" : "#78808A";

  const inkPalette = [primaryInk, primaryInk, secondaryInk, accentInk];

  // Clean hairline distraction arcs (no graph-paper mesh grid or neon dots)
  const curves: string[] = [];
  for (let i = 0; i < 3; i++) {
    const x1 = crypto.randomInt(4, 28);
    const y1 = crypto.randomInt(8, height - 8);
    const cx = crypto.randomInt(65, width - 65);
    const cy = crypto.randomInt(4, height - 4);
    const x2 = crypto.randomInt(width - 28, width - 4);
    const y2 = crypto.randomInt(8, height - 8);
    const stroke = i === 1 ? accentInk : lineNeutral;
    const opacity = i === 1 ? "0.35" : "0.4";
    curves.push(
      `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="1.25" stroke-linecap="round"/>`
    );
  }

  // Subtle monochrome speckles
  const dots: string[] = [];
  for (let i = 0; i < 10; i++) {
    const cx = crypto.randomInt(8, width - 8);
    const cy = crypto.randomInt(8, height - 8);
    const r = (crypto.randomInt(8, 14) / 10).toFixed(1);
    dots.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${lineNeutral}" fill-opacity="0.35"/>`);
  }

  // Crisp rotated monospace characters
  const chars: string[] = [];
  const stepX = (width - 36) / code.length;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const x = Math.round(22 + i * stepX + crypto.randomInt(-2, 3));
    const y = Math.round(35 + crypto.randomInt(-4, 5));
    const rotate = crypto.randomInt(-14, 15);
    const fontSize = crypto.randomInt(24, 28);
    const color = inkPalette[crypto.randomInt(0, inkPalette.length)];
    chars.push(
      `<text x="${x}" y="${y}" fill="${color}" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="${fontSize}" font-weight="700" transform="rotate(${rotate} ${x} ${y})">${ch}</text>`
    );
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Verification code image">`,
    `<rect width="100%" height="100%" fill="${bg}"/>`,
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

export function generateCaptchaChallenge(
  theme: CaptchaTheme = "light"
): CaptchaChallengeResponse {
  const code = generateCode();
  const nonce = crypto.randomBytes(16).toString("hex");
  const exp = Date.now() + CAPTCHA_TTL_MS;

  const payload = Buffer.from(JSON.stringify({ nonce, exp })).toString("base64url");
  const signature = signChallenge(nonce, exp, code);
  const svg = buildCaptchaSvg(code, theme);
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
    return { valid: false, error: "Please enter the 5 characters shown in the image." };
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, error: "That verification code is invalid. Please refresh for a new one." };
  }

  const [payloadB64, providedSig] = parts;
  let parsed: { nonce?: unknown; exp?: unknown };
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    return { valid: false, error: "That verification code is invalid. Please refresh for a new one." };
  }

  const { nonce, exp } = parsed;
  if (typeof nonce !== "string" || typeof exp !== "number") {
    return { valid: false, error: "That verification code is invalid. Please refresh for a new one." };
  }

  const now = Date.now();
  pruneExpiredNonces(now);

  if (now > exp) {
    return { valid: false, error: "That code expired. Try the new code shown." };
  }

  if (usedNonces.has(nonce)) {
    return { valid: false, error: "That code was already used. Try the new code shown." };
  }

  const normalizedAnswer = answer.trim().toUpperCase();
  const expectedSig = signChallenge(nonce, exp, normalizedAnswer);

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, error: "That code did not match the image. Try the new code shown." };
  }

  usedNonces.set(nonce, exp);
  return { valid: true };
}
