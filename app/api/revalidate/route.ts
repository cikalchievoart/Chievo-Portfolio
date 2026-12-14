import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';

/**
 * @swagger
 * /api/revalidate:
 *   post:
 *     summary: Invalidate Next.js ISR cache tags (Admin Only)
 *     tags:
 *       - System Cache
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Tag revalidated successfully
 */
export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get('tag');

    if (!tag) {
      return NextResponse.json({ error: 'Missing tag parameter' }, { status: 400 });
    }

    revalidateTag(tag);

    return NextResponse.json({
      revalidated: true,
      tag,
      now: Date.now(),
    });
  } catch (err) {
    return NextResponse.json({ error: 'Revalidation failed' }, { status: 500 });
  }
}
