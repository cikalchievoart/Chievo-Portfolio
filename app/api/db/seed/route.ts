import { createSystemContainer } from '@composition/SystemContainer';

/**
 * @swagger
 * /api/db/seed:
 *   post:
 *     summary: Seed initial portfolio data into Cloudflare D1 SQLite database
 *     description: Synchronizes projects, multi-image arrays, gallery items, skills matrix, and work experiences from static data into D1
 *     tags:
 *       - Database Synchronization
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Database seeded and synchronized successfully
 */
export async function POST(request: Request) {
  return createSystemContainer().systemController.seed(request);
}
