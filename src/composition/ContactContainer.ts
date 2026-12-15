import { CaptchaUseCase } from '@application/use-cases/contact/CaptchaUseCase';
import { ContactUseCase } from '@application/use-cases/contact/ContactUseCase';
import { NodemailerEmailGateway } from '@infrastructure/mail/NodemailerEmailGateway';
import { InMemoryRateLimiter } from '@infrastructure/security/InMemoryRateLimiter';
import { SvgCaptchaService } from '@infrastructure/security/SvgCaptchaService';
import { CaptchaController } from '@presentation/http/controllers/CaptchaController';
import { ContactController } from '@presentation/http/controllers/ContactController';

const sharedRateLimiter = new InMemoryRateLimiter(10 * 60 * 1000, 5);
const sharedCaptchaService = new SvgCaptchaService();

export function createContactContainer() {
  const emailGateway = new NodemailerEmailGateway();
  const contactUseCase = new ContactUseCase(
    emailGateway,
    sharedCaptchaService,
    sharedRateLimiter
  );
  const captchaUseCase = new CaptchaUseCase(sharedCaptchaService);

  return {
    contactUseCase,
    captchaUseCase,
    contactController: new ContactController(contactUseCase),
    captchaController: new CaptchaController(captchaUseCase),
  };
}
