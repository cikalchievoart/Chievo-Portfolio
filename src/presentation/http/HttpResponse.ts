import { NextResponse } from 'next/server';
import { DomainError } from '@domain/errors/DomainError';

export class HttpResponse {
  static ok<T extends Record<string, unknown>>(
    payload: T,
    init?: number | Record<string, string>
  ): NextResponse {
    if (typeof init === 'number') {
      return NextResponse.json(payload, { status: init });
    }
    return NextResponse.json(payload, { status: 200, headers: init });
  }

  static created<T extends Record<string, unknown>>(payload: T): NextResponse {
    return NextResponse.json(payload, { status: 201 });
  }

  static error(err: unknown, fallbackMessage = 'Internal server error'): NextResponse {
    if (err instanceof DomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }

    const message = err instanceof Error ? err.message : fallbackMessage;
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
