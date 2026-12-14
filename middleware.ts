import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWTToken } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Guard /admin/dashboard protected pages
  if (pathname.startsWith('/admin/dashboard')) {
    const token = request.cookies.get('jwt_token')?.value;

    if (!token) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyJWTToken(token);
    if (!payload) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Guard protected API mutations (POST, PUT, DELETE)
  const isProtectedApi = ['/api/projects', '/api/gallery', '/api/skills', '/api/experience', '/api/upload', '/api/db/seed'].some(route => 
    pathname.startsWith(route)
  );

  const isMutation = ['POST', 'PUT', 'DELETE'].includes(request.method);

  if (isProtectedApi && isMutation) {
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('jwt_token')?.value;
    
    const token = authHeader?.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : cookieToken;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: Missing JWT token' },
        { status: 401 }
      );
    }

    const payload = await verifyJWTToken(token);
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
  matcher: ['/admin/dashboard/:path*', '/api/projects/:path*', '/api/gallery/:path*', '/api/skills/:path*', '/api/experience/:path*', '/api/upload/:path*', '/api/upload', '/api/db/seed/:path*', '/api/db/seed'],
};
