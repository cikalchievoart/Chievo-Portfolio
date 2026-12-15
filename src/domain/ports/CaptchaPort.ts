export type CaptchaTheme = 'light' | 'dark';

export interface CaptchaChallengeResult {
  image: string;
  token: string;
  expiresAt: number;
}

export interface CaptchaVerificationResult {
  valid: boolean;
  error?: string;
}

export interface CaptchaPort {
  generate(theme: CaptchaTheme): CaptchaChallengeResult;
  verify(token: string, answer: string): CaptchaVerificationResult;
}
