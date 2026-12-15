import { CaptchaTheme, generateCaptchaChallenge } from "@/lib/captcha";

export const dynamic = "force-dynamic";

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
  const { searchParams } = new URL(request.url);
  const themeParam = searchParams.get("theme");
  const theme: CaptchaTheme = themeParam === "dark" ? "dark" : "light";

  const challenge = generateCaptchaChallenge(theme);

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
