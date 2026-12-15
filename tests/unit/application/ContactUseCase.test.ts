import { describe, expect, it, vi } from 'vitest';
import { ContactUseCase } from '@application/use-cases/contact/ContactUseCase';
import { RateLimitError } from '@domain/errors/RateLimitError';
import { ValidationError } from '@domain/errors/ValidationError';
import type { CaptchaPort } from '@domain/ports/CaptchaPort';
import type { EmailGatewayPort } from '@domain/ports/EmailGatewayPort';
import type { RateLimiterPort } from '@domain/ports/RateLimiterPort';

function createMocks(limited = false, captchaValid = true) {
  const emailGateway: EmailGatewayPort = {
    sendContactInquiry: vi.fn(async () => {}),
  };
  const captcha: CaptchaPort = {
    generate: vi.fn(() => ({ image: 'data:...', token: 'tok', expiresAt: Date.now() + 1000 })),
    verify: vi.fn(() =>
      captchaValid ? { valid: true } : { valid: false, error: 'Wrong CAPTCHA' }
    ),
  };
  const rateLimiter: RateLimiterPort = {
    isLimited: vi.fn(() => limited),
  };
  return { emailGateway, captcha, rateLimiter };
}

describe('ContactUseCase', () => {
  it('sends inquiry when input and CAPTCHA are valid', async () => {
    const { emailGateway, captcha, rateLimiter } = createMocks();
    const useCase = new ContactUseCase(emailGateway, captcha, rateLimiter);

    const res = await useCase.submit({
      name: 'Alex',
      email: 'alex@example.com',
      subject: 'Hello',
      message: 'Let us collaborate',
      captchaToken: 'tok',
      captchaAnswer: 'ABCDE',
      ip: '1.2.3.4',
    });

    expect(res.message).toBe('Message sent.');
    expect(emailGateway.sendContactInquiry).toHaveBeenCalledTimes(1);
  });

  it('silently accepts honeypot spam without dispatching email', async () => {
    const { emailGateway, captcha, rateLimiter } = createMocks();
    const useCase = new ContactUseCase(emailGateway, captcha, rateLimiter);

    const res = await useCase.submit({
      name: 'Bot',
      email: 'bot@spam.com',
      subject: 'Spam',
      message: 'Buy now',
      website: 'https://spam.invalid',
    });

    expect(res.message).toBe('Message sent.');
    expect(emailGateway.sendContactInquiry).not.toHaveBeenCalled();
  });

  it('rejects rate-limited or invalid email/CAPTCHA submissions', async () => {
    const limited = createMocks(true, true);
    await expect(
      new ContactUseCase(limited.emailGateway, limited.captcha, limited.rateLimiter).submit({
        ip: '1.2.3.4',
      })
    ).rejects.toBeInstanceOf(RateLimitError);

    const badCaptcha = createMocks(false, false);
    await expect(
      new ContactUseCase(
        badCaptcha.emailGateway,
        badCaptcha.captcha,
        badCaptcha.rateLimiter
      ).submit({
        name: 'Alex',
        email: 'alex@example.com',
        subject: 'Subj',
        message: 'Body',
        captchaToken: 'tok',
        captchaAnswer: 'WRONG',
      })
    ).rejects.toBeInstanceOf(ValidationError);
  });
});
