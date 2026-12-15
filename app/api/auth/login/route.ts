import { createAuthContainer } from '@composition/AuthContainer';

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
  return createAuthContainer().authController.login(request);
}
