import { createSystemContainer } from '@composition/SystemContainer';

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
  return createSystemContainer().systemController.revalidate(request);
}
