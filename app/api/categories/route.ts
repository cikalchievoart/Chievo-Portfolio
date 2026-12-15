import { NextRequest } from 'next/server';
import { createPortfolioContainer } from '@composition/PortfolioContainer';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Retrieve master categories across portfolio sections
 *     tags:
 *       - Categories
 *     parameters:
 *       - in: query
 *         name: section
 *         schema:
 *           type: string
 *           enum: [projects, skills, gallery, experience]
 *         required: false
 *         description: Filter categories by target section
 *     responses:
 *       200:
 *         description: List of master categories retrieved successfully
 *   post:
 *     summary: Create a new master category (Admin)
 *     tags:
 *       - Categories
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, section]
 *             properties:
 *               name:
 *                 type: string
 *               section:
 *                 type: string
 *                 enum: [projects, skills, gallery, experience]
 *               description:
 *                 type: string
 *               order:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Category created successfully
 *   put:
 *     summary: Update an existing master category (Admin)
 *     tags:
 *       - Categories
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Category updated successfully
 *   delete:
 *     summary: Delete a master category by id query param (Admin)
 *     tags:
 *       - Categories
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category deleted successfully
 */
export async function GET(req: NextRequest) {
  return createPortfolioContainer().categoryController.list(req);
}

export async function POST(req: NextRequest) {
  return createPortfolioContainer().categoryController.create(req);
}

export async function PUT(req: NextRequest) {
  return createPortfolioContainer().categoryController.update(req);
}

export async function DELETE(req: NextRequest) {
  return createPortfolioContainer().categoryController.remove(req);
}
