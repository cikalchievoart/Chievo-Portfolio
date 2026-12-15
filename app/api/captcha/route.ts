import { generateCaptchaChallenge } from "@/lib/captcha";

export const dynamic = "force-dynamic";

/**
 * @swagger
 * /api/captcha:
 *   get:
 *     summary: Generate a new SVG CAPTCHA challenge
 *     tags:
 *       - Contact & CAPTCHA
 *     responses:
 *       200:
 *         description: CAPTCHA SVG data URI and signed challenge token
 */
export async function GET() {
  const challenge = generateCaptchaChallenge();

  return Response.json(
    {
      success: true,
      ...challenge,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    }
  );
}
