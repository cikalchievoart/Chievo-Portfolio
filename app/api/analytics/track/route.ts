import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/db';
import * as schema from '@/db/schema';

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
  try {
    const body = await req.json().catch(() => ({}));
    const path = body.path || '/';
    const referrer = body.referrer || 'Direct';
    
    // Extract geo & device headers from Cloudflare / Next.js
    const country = req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country') || 'ID';
    const userAgent = req.headers.get('user-agent') || 'Unknown';
    const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '127.0.0.1';

    // Generate anonymous visitor hash based on IP + day
    const today = new Date().toISOString().slice(0, 10);
    let hash = 0;
    const str = `${ip}-${userAgent}-${today}`;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    const visitorHash = `v_${Math.abs(hash).toString(16)}`;

    // Determine device category
    let device = 'Desktop';
    if (/mobile/i.test(userAgent)) device = 'Mobile';
    else if (/tablet|ipad/i.test(userAgent)) device = 'Tablet';

    // Determine browser category
    let browser = 'Chrome';
    if (/firefox/i.test(userAgent)) browser = 'Firefox';
    else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = 'Safari';
    else if (/edg/i.test(userAgent)) browser = 'Edge';

    const db = getDb();
    await db.insert(schema.visitorAnalytics).values({
      path,
      visitorHash,
      country: country.toUpperCase(),
      city: req.headers.get('cf-ipcity') || 'Batam',
      device,
      browser,
      referrer: referrer.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || 'Direct',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    // Fail silently so tracking never breaks visitor experience
    return NextResponse.json({ success: false, error: 'Tracking failed' }, { status: 200 });
  }
}
