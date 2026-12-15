import { createAuthContainer } from '@composition/AuthContainer';

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current authenticated admin session
 *     tags:
 *       - Authentication
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Active admin user session details
 *       401:
 *         description: Unauthorized
 */
export async function GET(request: Request) {
  return createAuthContainer().authController.me(request);
}
