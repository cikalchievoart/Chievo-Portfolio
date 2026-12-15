import { NextRequest } from 'next/server';
import { createAnalyticsContainer } from '@composition/AnalyticsContainer';

/**
 * @swagger
 * /api/analytics/track:
 *   post:
 *     summary: Record a visitor page view event
 *     description: Anonymously logs visitor path, country, device, and referrer into Cloudflare D1
 *     tags:
 *       - Visitor Telemetry
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               path:
 *                 type: string
 *                 example: "/#projects"
 *               referrer:
 *                 type: string
 *                 example: "https://linkedin.com/in/chievo"
 *     responses:
 *       200:
 *         description: Event tracked in D1 successfully
 */
export async function POST(req: NextRequest) {
  return createAnalyticsContainer().analyticsController.track(req);
}
