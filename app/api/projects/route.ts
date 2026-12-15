import { NextRequest } from 'next/server';
import { createPortfolioContainer } from '@composition/PortfolioContainer';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/projects:
 *   get:
 *     summary: Retrieve all portfolio projects from Cloudflare D1
 *     tags:
 *       - Projects
 *     responses:
 *       200:
 *         description: List of projects retrieved successfully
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
 *                         example: "project-1"
 *                       title:
 *                         type: string
 *                         example: "Mahakarya XR"
 *                       fullDescription:
 *                         type: string
 *                         example: "Virtual Reality welding simulation with haptic feedback."
 *                       tags:
 *                         type: array
 *                         items:
 *                           type: string
 *                         example: ["Unity 3D", "C#", "VR"]
 *                       images:
 *                         type: array
 *                         items:
 *                           type: string
 *                         example: ["/images/mahakarya1.png"]
 *   post:
 *     summary: Create a new project in D1 (Admin)
 *     tags:
 *       - Projects
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - fullDescription
 *               - tags
 *             properties:
 *               title:
 *                 type: string
 *                 description: Project display title
 *                 example: "Simulasi VR Keselamatan Kerja"
 *               fullDescription:
 *                 type: string
 *                 description: Detailed narrative of the project
 *                 example: "Interactive VR health & safety training module developed with Unity and Oculus SDK."
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: List of technology tags
 *                 example: ["Unity 3D", "C#", "Meta Quest", "Game"]
 *               imageUrl:
 *                 type: string
 *                 description: Cover image URL (from Cloudflare R2 or local static path)
 *                 example: "/images/mahakarya1.png"
 *               linkUrl:
 *                 type: string
 *                 description: External live demo or GitHub link
 *                 example: "https://github.com/cikalchievo/vr-safety"
 *               embedUrl:
 *                 type: string
 *                 description: Embedded YouTube or video walkthrough URL
 *                 example: "https://www.youtube.com/embed/dQw4w9WgXcQ"
 *               modalType:
 *                 type: string
 *                 enum: [youtube, gdrive, customText]
 *                 example: "youtube"
 *               featured:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Project created successfully
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update an existing project in D1 (Admin)
 *     tags:
 *       - Projects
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
 *               - title
 *             properties:
 *               id:
 *                 type: string
 *                 description: Unique project UUID or ID to update
 *                 example: "project-1"
 *               title:
 *                 type: string
 *                 example: "Updated Project Title"
 *               fullDescription:
 *                 type: string
 *                 example: "Updated comprehensive description with new features and stack."
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Unity 3D", "C#", "IoT"]
 *               imageUrl:
 *                 type: string
 *                 example: "/images/mahakarya1.png"
 *               linkUrl:
 *                 type: string
 *                 example: "https://github.com/cikalchievo/updated"
 *               embedUrl:
 *                 type: string
 *                 example: "https://www.youtube.com/embed/example"
 *               featured:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Project updated successfully
 *       400:
 *         description: Project ID is missing
 *   delete:
 *     summary: Delete a project from D1 (Admin)
 *     tags:
 *       - Projects
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the project to delete
 *         example: "project-1"
 *     responses:
 *       200:
 *         description: Project deleted successfully
 *       400:
 *         description: Project ID required
 */

export async function GET() {
  return createPortfolioContainer().projectController.list();
}

export async function POST(req: NextRequest) {
  return createPortfolioContainer().projectController.create(req);
}

export async function PUT(req: NextRequest) {
  return createPortfolioContainer().projectController.update(req);
}

export async function DELETE(req: NextRequest) {
  return createPortfolioContainer().projectController.remove(req);
}
