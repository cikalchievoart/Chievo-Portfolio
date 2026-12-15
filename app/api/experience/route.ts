import { NextRequest } from 'next/server';
import { createPortfolioContainer } from '@composition/PortfolioContainer';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/experience:
 *   get:
 *     summary: Retrieve all work experiences from Cloudflare D1
 *     tags:
 *       - Experience
 *     responses:
 *       200:
 *         description: List of experiences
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
 *                         example: "exp-1"
 *                       company:
 *                         type: string
 *                         example: "PT SMOE Indonesia"
 *                       role:
 *                         type: string
 *                         example: "IT Programmer & Systems Support"
 *                       period:
 *                         type: string
 *                         example: "Aug 2025 - Present"
 *                       location:
 *                         type: string
 *                         example: "Batam, Indonesia"
 *                       details:
 *                         type: array
 *                         items:
 *                           type: string
 *                         example: ["Developed internal web applications", "Maintained network infrastructure"]
 *   post:
 *     summary: Create new work experience entry in D1 (Admin)
 *     tags:
 *       - Experience
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *               - company
 *               - period
 *             properties:
 *               role:
 *                 type: string
 *                 description: Position / Job title
 *                 example: "Unity 3D Game Programmer"
 *               company:
 *                 type: string
 *                 description: Company or Institution name
 *                 example: "Independent Game Studio"
 *               type:
 *                 type: string
 *                 example: "Full-time"
 *               period:
 *                 type: string
 *                 example: "Jan 2025 - Dec 2025"
 *               location:
 *                 type: string
 *                 example: "Batam, Indonesia"
 *               details:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Key responsibilities or achievements
 *                 example: ["Programmed VR simulation mechanics in C#", "Integrated Oculus Touch SDK and haptic sensors"]
 *     responses:
 *       201:
 *         description: Experience created successfully
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update work experience entry in D1 (Admin)
 *     tags:
 *       - Experience
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - role
 *               - company
 *             properties:
 *               id:
 *                 type: string
 *                 description: Unique ID of the experience record
 *                 example: "exp-1"
 *               role:
 *                 type: string
 *                 example: "Senior Game Programmer"
 *               company:
 *                 type: string
 *                 example: "PT Digital Studio"
 *               type:
 *                 type: string
 *                 example: "Full-time"
 *               period:
 *                 type: string
 *                 example: "2024 - 2025"
 *               location:
 *                 type: string
 *                 example: "Batam, ID"
 *               details:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Optimized rendering pipeline", "Refactored shader logic"]
 *     responses:
 *       200:
 *         description: Experience updated successfully
 *       400:
 *         description: Experience ID is required
 *   delete:
 *     summary: Delete work experience entry from D1 (Admin)
 *     tags:
 *       - Experience
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the experience to delete
 *         example: "exp-1"
 *     responses:
 *       200:
 *         description: Experience deleted successfully
 *       400:
 *         description: Experience ID required
 */

export async function GET() {
  return createPortfolioContainer().experienceController.list();
}

export async function POST(req: NextRequest) {
  return createPortfolioContainer().experienceController.create(req);
}

export async function PUT(req: NextRequest) {
  return createPortfolioContainer().experienceController.update(req);
}

export async function DELETE(req: NextRequest) {
  return createPortfolioContainer().experienceController.remove(req);
}
