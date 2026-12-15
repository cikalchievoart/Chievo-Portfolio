import { NextRequest } from 'next/server';
import { createPortfolioContainer } from '@composition/PortfolioContainer';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: Retrieve hero profile & biography settings
 *     tags:
 *       - Profile
 *     responses:
 *       200:
 *         description: Profile identity retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                       example: "Cikal Chievo Arment"
 *                     bio:
 *                       type: string
 *                       example: "Multimedia Engineering Technology graduate specializing in VR game programming..."
 *                     avatarUrl:
 *                       type: string
 *                       example: "/images/profil.jpg"
 *                     headlineRoles:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["GAME PROGRAMMER", "IT PROGRAMMER", "IT OFFICER"]
 *                     status:
 *                       type: string
 *                       example: "Available for Work · Batam, ID"
 *   put:
 *     summary: Update hero profile and bio (Admin)
 *     tags:
 *       - Profile
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Cikal Chievo Arment"
 *               bio:
 *                 type: string
 *                 example: "Multimedia Engineering Technology graduate specializing in VR game programming, hardware-integrated simulators, and IT Infrastructure."
 *               avatarUrl:
 *                 type: string
 *                 example: "/images/profil.jpg"
 *               headlineRoles:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["GAME PROGRAMMER", "IT PROGRAMMER", "IT OFFICER"]
 *               location:
 *                 type: string
 *                 example: "Batam, Riau Islands, Indonesia"
 *               status:
 *                 type: string
 *                 example: "Available for Work · Batam, ID"
 *     responses:
 *       200:
 *         description: Profile updated in D1 successfully
 *       500:
 *         description: Server error
 */

export async function GET() {
  return createPortfolioContainer().profileController.show();
}

export async function PUT(req: NextRequest) {
  return createPortfolioContainer().profileController.update(req);
}
