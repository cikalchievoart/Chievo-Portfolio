import type {
  CaptchaChallengeResult,
  CaptchaPort,
  CaptchaTheme,
} from '@domain/ports/CaptchaPort';

export class CaptchaUseCase {
  constructor(private readonly captchaService: CaptchaPort) {}

  generate(theme: CaptchaTheme = 'light'): CaptchaChallengeResult {
    return this.captchaService.generate(theme);
  }
}
