import { createAnalyticsContainer } from '@composition/AnalyticsContainer';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/analytics/stats:
 *   get:
 *     summary: Retrieve strictly real-time visitor analytics from Cloudflare D1
 *     description: Returns actual 100% real tracked page views, unique visitors, daily series, devices, referrers, and countries
 *     tags:
 *       - Visitor Telemetry
 *     responses:
 *       200:
 *         description: Real database analytics summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 isRealData:
 *                   type: boolean
 *                   example: true
 *                 stats:
 *                   type: object
 *                   properties:
 *                     totalViews:
 *                       type: integer
 *                       example: 142
 *                     uniqueVisitors:
 *                       type: integer
 *                       example: 58
 *                     todayViews:
 *                       type: integer
 *                       example: 12
 *                     todayUniques:
 *                       type: integer
 *                       example: 6
 */
export async function GET() {
  return createAnalyticsContainer().analyticsController.stats();
}
