import { NextRequest } from 'next/server';
import { createPortfolioContainer } from '@composition/PortfolioContainer';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/skills:
 *   get:
 *     summary: Retrieve all technical skills from Cloudflare D1
 *     tags:
 *       - Skills
 *     responses:
 *       200:
 *         description: List of skills
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "skill-1"
 *                       name:
 *                         type: string
 *                         example: "Unity 3D"
 *                       category:
 *                         type: string
 *                         example: "Game Dev & XR"
 *                       proficiency:
 *                         type: integer
 *                         example: 90
 *                       icon:
 *                         type: string
 *                         example: "fa-solid fa-gamepad"
 *   post:
 *     summary: Create new skill in D1 (Admin)
 *     tags:
 *       - Skills
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the technology/skill
 *                 example: "Unreal Engine 5"
 *               category:
 *                 type: string
 *                 enum: [Game Dev & XR, IT & Systems, Multimedia & Design, Professional & Team]
 *                 example: "Game Dev & XR"
 *               proficiency:
 *                 type: integer
 *                 description: Score from 0 to 100
 *                 example: 85
 *               icon:
 *                 type: string
 *                 description: FontAwesome icon class
 *                 example: "fa-solid fa-cube"
 *     responses:
 *       201:
 *         description: Skill created successfully
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update skill in D1 (Admin)
 *     tags:
 *       - Skills
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               id:
 *                 type: string
 *                 example: "skill-1"
 *               name:
 *                 type: string
 *                 example: "Unity 3D"
 *               category:
 *                 type: string
 *                 example: "Game Dev & XR"
 *               proficiency:
 *                 type: integer
 *                 example: 95
 *               icon:
 *                 type: string
 *                 example: "fa-solid fa-gamepad"
 *     responses:
 *       200:
 *         description: Skill updated successfully
 *       400:
 *         description: Skill ID or Name is required
 *   delete:
 *     summary: Delete skill from D1 (Admin)
 *     tags:
 *       - Skills
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: false
 *         schema:
 *           type: string
 *         description: Unique ID of the skill to delete
 *         example: "skill-1"
 *       - in: query
 *         name: name
 *         required: false
 *         schema:
 *           type: string
 *         description: Or the Name of the skill to delete
 *         example: "Unity 3D"
 *     responses:
 *       200:
 *         description: Skill deleted successfully
 *       400:
 *         description: ID or Name parameter required
 */

export async function GET() {
  return createPortfolioContainer().skillController.list();
}

export async function POST(req: NextRequest) {
  return createPortfolioContainer().skillController.create(req);
}

export async function PUT(req: NextRequest) {
  return createPortfolioContainer().skillController.update(req);
}

export async function DELETE(req: NextRequest) {
  return createPortfolioContainer().skillController.remove(req);
}
