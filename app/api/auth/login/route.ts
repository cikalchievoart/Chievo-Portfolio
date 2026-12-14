import { NextResponse } from 'next/server';
import { signJWTToken } from '@/lib/auth';
import { comparePassword, hashPassword } from '@/lib/password';

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Authenticate admin user
 *     description: Authenticates admin credentials and sets HTTP-only JWT cookie.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@chievo.com
 *               password:
 *                 type: string
 *                 example: AdminSecret123!
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid email or password
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Default admin credentials check or DB lookup fallback
    const defaultAdminEmail = process.env.ADMIN_EMAIL || 'admin@chievo.com';
    const defaultAdminPassword = process.env.ADMIN_PASSWORD || 'AdminSecret123!';

    let isValid = false;

    if (email === defaultAdminEmail) {
      if (password === defaultAdminPassword) {
        isValid = true;
      } else {
        const hashedDefault = await hashPassword(defaultAdminPassword);
        isValid = await comparePassword(password, hashedDefault);
      }
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const token = await signJWTToken({
      sub: 'admin-01',
      email,
      role: 'admin',
    });

    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: {
        email,
        role: 'admin',
      },
      token,
    });

    // Set HTTP-Only Cookie
    response.cookies.set('jwt_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}
