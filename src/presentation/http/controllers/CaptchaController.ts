import { NextResponse } from 'next/server';
import type { CaptchaUseCase } from '@application/use-cases/contact/CaptchaUseCase';
import type { CaptchaTheme } from '@domain/ports/CaptchaPort';

export class CaptchaController {
  constructor(private readonly captchaUseCase: CaptchaUseCase) {}

  generate(request: Request) {
    const { searchParams } = new URL(request.url);
    const themeParam = searchParams.get('theme');
    const theme: CaptchaTheme = themeParam === 'dark' ? 'dark' : 'light';
    const challenge = this.captchaUseCase.generate(theme);

    return NextResponse.json(
      { success: true, ...challenge },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        },
      }
    );
  }
}
