import { createContactContainer } from '@composition/ContactContainer';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/captcha:
 *   get:
 *     summary: Generate a new SVG CAPTCHA challenge
 *     tags:
 *       - Contact & CAPTCHA
 *     parameters:
 *       - in: query
 *         name: theme
 *         schema:
 *           type: string
 *           enum: [light, dark]
 *         description: Visual theme for the generated SVG image
 *     responses:
 *       200:
 *         description: CAPTCHA SVG data URI and signed challenge token
 */
export async function GET(request: Request) {
  return createContactContainer().captchaController.generate(request);
}
