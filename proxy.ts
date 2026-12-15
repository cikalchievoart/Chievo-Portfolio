import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { JoseTokenService } from '@infrastructure/security/JoseTokenService';
import { HttpAuthContext } from '@presentation/http/HttpAuthContext';

const tokenService = new JoseTokenService();

const PROTECTED_API_PREFIXES = [
  '/api/categories',
  '/api/projects',
  '/api/gallery',
  '/api/skills',
  '/api/experience',
  '/api/profile',
  '/api/upload',
  '/api/db/seed',
  '/api/revalidate',
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin/dashboard')) {
    const token = request.cookies.get('jwt_token')?.value;

    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    const payload = await tokenService.verify(token);
    if (!payload) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  const isProtectedApi = PROTECTED_API_PREFIXES.some((route) =>
    pathname.startsWith(route)
  );
  const isMutation = ['POST', 'PUT', 'DELETE'].includes(request.method);

  if (isProtectedApi && isMutation) {
    const token = HttpAuthContext.extractTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: Missing JWT token' },
        { status: 401 }
      );
    }

    const payload = await tokenService.verify(token);
    if (!payload) {
      return NextResponse.json(
        { error: 'Unauthorized: Invalid or expired token' },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/dashboard/:path*',
    '/api/categories/:path*',
    '/api/categories',
    '/api/projects/:path*',
    '/api/gallery/:path*',
    '/api/skills/:path*',
    '/api/experience/:path*',
    '/api/profile/:path*',
    '/api/profile',
    '/api/upload/:path*',
    '/api/upload',
    '/api/db/seed/:path*',
    '/api/db/seed',
    '/api/revalidate/:path*',
    '/api/revalidate',
  ],
};
