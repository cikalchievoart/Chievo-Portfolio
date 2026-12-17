import { createContactContainer } from '@composition/ContactContainer';

/**
 * @swagger
 * /api/contact:
 *   post:
 *     summary: Verify CAPTCHA and submit contact inquiry
 *     tags:
 *       - Contact & CAPTCHA
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - subject
 *               - message
 *               - captchaToken
 *               - captchaAnswer
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Dr. Alexander Wright"
 *               email:
 *                 type: string
 *                 example: "alexander@technologies.com"
 *               subject:
 *                 type: string
 *                 example: "Simulasi VR & Proyek Hardware"
 *               message:
 *                 type: string
 *                 example: "Halo Chievo, kami tertarik mengajak kolaborasi pembuatan simulator VR interaktif..."
 *               captchaToken:
 *                 type: string
 *                 description: Signed challenge token obtained from GET /api/captcha
 *               captchaAnswer:
 *                 type: string
 *                 description: 5-character CAPTCHA answer entered by the user
 *                 example: "A7K3M"
 *     responses:
 *       200:
 *         description: Message verified and sent successfully
 *       400:
 *         description: Validation error or invalid/expired CAPTCHA
 *       429:
 *         description: Rate limit exceeded
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  return createContactContainer().contactController.submit(request);
}
