import { NextRequest } from 'next/server';
import { createPortfolioContainer } from '@composition/PortfolioContainer';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/gallery:
 *   get:
 *     summary: Retrieve all exhibition gallery items from Cloudflare D1
 *     tags:
 *       - Gallery
 *     responses:
 *       200:
 *         description: List of gallery items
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
 *                         example: "gallery-1"
 *                       title:
 *                         type: string
 *                         example: "National Gamecomm Expo 2024"
 *                       category:
 *                         type: string
 *                         example: "Exhibition"
 *                       image:
 *                         type: string
 *                         example: "/images/background1.jpg"
 *                       dimensions:
 *                         type: string
 *                         example: "1920x1080"
 *                       aspectRatio:
 *                         type: string
 *                         example: "16/9"
 *   post:
 *     summary: Create a gallery exhibition entry in D1 (Admin)
 *     tags:
 *       - Gallery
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
 *               - imageUrl
 *             properties:
 *               title:
 *                 type: string
 *                 description: Title or caption of the exhibition item
 *                 example: "Indie Game Festival Jakarta"
 *               category:
 *                 type: string
 *                 example: "Exhibition"
 *               imageUrl:
 *                 type: string
 *                 description: WebP image URL from Cloudflare R2
 *                 example: "/images/background1.jpg"
 *               dimensions:
 *                 type: string
 *                 example: "1920x1080"
 *               aspectRatio:
 *                 type: string
 *                 enum: [16/9, 21/9, 4/3, 1/1]
 *                 example: "16/9"
 *     responses:
 *       201:
 *         description: Gallery item created successfully
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update gallery exhibition entry in D1 (Admin)
 *     tags:
 *       - Gallery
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
 *                 description: Unique gallery entry ID
 *                 example: "gallery-1"
 *               title:
 *                 type: string
 *                 example: "Updated Exhibition Title"
 *               category:
 *                 type: string
 *                 example: "Showcase"
 *               imageUrl:
 *                 type: string
 *                 example: "/images/background1.jpg"
 *               dimensions:
 *                 type: string
 *                 example: "1920x1080"
 *               aspectRatio:
 *                 type: string
 *                 example: "16/9"
 *     responses:
 *       200:
 *         description: Gallery item updated successfully
 *       400:
 *         description: Gallery ID is required
 *   delete:
 *     summary: Delete gallery exhibition entry from D1 (Admin)
 *     tags:
 *       - Gallery
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the gallery item to delete
 *         example: "gallery-1"
 *     responses:
 *       200:
 *         description: Gallery item deleted successfully
 *       400:
 *         description: Gallery item ID required
 */

export async function GET() {
  return createPortfolioContainer().galleryController.list();
}

export async function POST(req: NextRequest) {
  return createPortfolioContainer().galleryController.create(req);
}

export async function PUT(req: NextRequest) {
  return createPortfolioContainer().galleryController.update(req);
}

export async function DELETE(req: NextRequest) {
  return createPortfolioContainer().galleryController.remove(req);
}
