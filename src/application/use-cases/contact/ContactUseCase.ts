import { RateLimitError } from '@domain/errors/RateLimitError';
import { ValidationError } from '@domain/errors/ValidationError';
import type { CaptchaPort } from '@domain/ports/CaptchaPort';
import type { EmailGatewayPort } from '@domain/ports/EmailGatewayPort';
import type { RateLimiterPort } from '@domain/ports/RateLimiterPort';
import { EmailAddressValueObject } from '@domain/value-objects/EmailAddressValueObject';
import type { SubmitContactDto } from '../../dto/ContactDto';

export class ContactUseCase {
  constructor(
    private readonly emailGateway: EmailGatewayPort,
    private readonly captchaService: CaptchaPort,
    private readonly rateLimiter: RateLimiterPort
  ) {}

  async submit(dto: SubmitContactDto): Promise<{ message: string }> {
    const ip = dto.ip || 'unknown';
    if (this.rateLimiter.isLimited(ip)) {
      throw new RateLimitError(
        'You have sent several messages in a row. Please wait 10 minutes before trying again.'
      );
    }

    if (dto.website) {
      return { message: 'Message sent.' };
    }

    const { name, email, subject, message, captchaToken, captchaAnswer } = dto;
    if (!name || !email || !subject || !message) {
      throw new ValidationError('Please fill in your name, email, subject, and message.');
    }

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string'
    ) {
      throw new ValidationError('Please check your form entries and try again.');
    }

    const validEmail = EmailAddressValueObject.create(email);

    if (name.length > 100 || subject.length > 200 || message.length > 5000) {
      throw new ValidationError(
        'Your message or subject is too long. Please shorten it and try again.'
      );
    }

    const captchaResult = this.captchaService.verify(
      typeof captchaToken === 'string' ? captchaToken : '',
      typeof captchaAnswer === 'string' ? captchaAnswer : ''
    );
    if (!captchaResult.valid) {
      throw new ValidationError(
        captchaResult.error || 'That code did not match the image. Try the new code shown.'
      );
    }

    await this.emailGateway.sendContactInquiry({
      name: name.trim(),
      email: validEmail.value,
      subject: subject.trim(),
      message: message.trim(),
    });

    return { message: 'Message sent.' };
  }
}
