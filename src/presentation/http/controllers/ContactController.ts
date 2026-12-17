import type { ContactUseCase } from '@application/use-cases/contact/ContactUseCase';
import { DomainError } from '@domain/errors/DomainError';
import { HttpResponse } from '../HttpResponse';

export class ContactController {
  constructor(private readonly contactUseCase: ContactUseCase) {}

  async submit(request: Request) {
    try {
      const body = await request.json();
      const ip =
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        request.headers.get('x-real-ip') ||
        'unknown';

      const result = await this.contactUseCase.submit({ ...body, ip });
      return HttpResponse.ok({ success: true, message: result.message });
    } catch (error) {
      if (error instanceof DomainError) {
        return HttpResponse.error(error);
      }
      const errObj = error as {
        name?: string;
        message?: string;
        code?: string;
        responseCode?: number;
        command?: string;
      };
      console.error('ContactController error:', {
        name: errObj?.name,
        message: errObj?.message,
        code: errObj?.code,
        responseCode: errObj?.responseCode,
        command: errObj?.command,
      });
      return HttpResponse.ok(
        {
          success: false,
          error:
            'Could not send your message right now. Please try again or email cikalchievo01@gmail.com directly.',
        },
        500
      );
    }
  }
}
