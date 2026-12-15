import { cookies } from 'next/headers';

export class HttpAuthContext {
  static extractTokenFromRequest(request: Request): string | null {
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    const cookieHeader = request.headers.get('cookie') || '';
    const match = cookieHeader.match(/(?:^|;\s*)jwt_token=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  }

  static async extractToken(request: Request): Promise<string | null> {
    const fromHeader = HttpAuthContext.extractTokenFromRequest(request);
    if (fromHeader) return fromHeader;

    try {
      const cookieStore = await cookies();
      return cookieStore.get('jwt_token')?.value ?? null;
    } catch {
      return null;
    }
  }
}
