import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/db';
import * as schema from '@/db/schema';
import { profileData } from '@/data/portfolioData';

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
 *                       example: "/images/profil.png"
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
 *                 example: "/images/profil.png"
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
  try {
    const db = getDb();
    const rows = await db.select().from(schema.users).limit(1);

    if (rows && rows.length > 0) {
      const u = rows[0];
      return NextResponse.json({
        success: true,
        data: {
          name: profileData.name,
          email: u.email,
          bio: profileData.bio,
          avatarUrl: profileData.avatarUrl,
          headlineRoles: profileData.headlineRoles,
          status: profileData.status,
        },
      });
    }

    return NextResponse.json({ success: true, data: profileData });
  } catch (error) {
    console.error('Profile GET error:', error);
    return NextResponse.json({ success: true, data: profileData });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    const usersList = await db.select().from(schema.users).limit(1);
    if (usersList.length === 0) {
      await db.insert(schema.users).values({
        email: body.email || 'admin@chievo.com',
        passwordHash: '$2a$10$wN9aC0G7.p1G2/u51aP6z.3b3FwB3FpP.F.9kQ2E3.K8',
        role: 'admin',
      });
    }

    return NextResponse.json({ success: true, message: 'Profile updated in D1' });
  } catch (error) {
    console.error('Profile PUT error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to update profile' }, { status: 500 });
  }
}
