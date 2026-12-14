import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/db';
import * as schema from '@/db/schema';
import { eq, desc, asc } from 'drizzle-orm';
import { galleryData } from '@/data/portfolioData';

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

function parseImages(imgField: any, singleUrl?: string, defaultFallback: string[] = []): string[] {
  if (Array.isArray(imgField) && imgField.length > 0) return imgField;
  if (typeof imgField === 'string' && imgField.trim()) {
    try {
      const parsed = JSON.parse(imgField);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      if (imgField.includes(',')) {
        return imgField.split(',').map((s) => s.trim()).filter(Boolean);
      }
      return [imgField.trim()];
    }
  }
  if (defaultFallback && defaultFallback.length > 0) return defaultFallback;
  if (singleUrl) return [singleUrl];
  return ['/images/background1.jpg'];
}

export async function GET() {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.gallery).orderBy(asc(schema.gallery.order));

    if (rows && rows.length > 0) {
      const data = rows.map((r) => {
        const staticMatch = galleryData.find((g) => g.id === r.id || g.title.toLowerCase() === r.title.toLowerCase());
        const resolvedImages = parseImages(r.images, r.imageUrl, staticMatch?.images);

        return {
          id: r.id,
          title: r.title,
          description: r.description || staticMatch?.description || r.title,
          category: r.category,
          image: r.imageUrl,
          images: resolvedImages,
          dimensions: r.dimensions || '1920x1080',
          aspectRatio: r.aspectRatio || '16/9',
        };
      });
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json({ success: true, data: galleryData });
  } catch (error) {
    console.error('Gallery GET error:', error);
    return NextResponse.json({ success: true, data: galleryData });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    const id = body.id || crypto.randomUUID();
    const title = body.title || 'Untitled Exhibition';
    const description = body.description || body.title;
    const category = body.category || 'Exhibition';
    const imagesList = Array.isArray(body.images) && body.images.length > 0
      ? body.images
      : (body.imageUrl || body.image ? [body.imageUrl || body.image] : ['/images/background1.jpg']);
    const imageUrl = imagesList[0];
    const dimensions = body.dimensions || '1920x1080';
    const aspectRatio = body.aspectRatio || '16/9';

    await db.insert(schema.gallery).values({
      id,
      title,
      description,
      category,
      dimensions,
      imageUrl,
      images: imagesList,
      aspectRatio,
      order: body.order || 0,
    });

    return NextResponse.json({ success: true, message: 'Gallery item created in D1', id }, { status: 201 });
  } catch (error) {
    console.error('Gallery POST error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to create gallery item' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    if (!body.id) {
      return NextResponse.json({ error: 'Gallery item ID is required' }, { status: 400 });
    }

    const imagesList = Array.isArray(body.images) && body.images.length > 0
      ? body.images
      : (body.imageUrl || body.image ? [body.imageUrl || body.image] : undefined);
    const coverUrl = imagesList ? imagesList[0] : (body.image || body.imageUrl);

    await db
      .update(schema.gallery)
      .set({
        title: body.title || undefined,
        description: body.description || undefined,
        category: body.category || undefined,
        dimensions: body.dimensions || undefined,
        imageUrl: coverUrl || undefined,
        images: imagesList || undefined,
        aspectRatio: body.aspectRatio || undefined,
      })
      .where(eq(schema.gallery.id, body.id));

    return NextResponse.json({ success: true, message: 'Gallery item updated in D1' });
  } catch (error) {
    console.error('Gallery PUT error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to update gallery item' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Gallery item ID is required' }, { status: 400 });
    }

    await db.delete(schema.gallery).where(eq(schema.gallery.id, id));

    return NextResponse.json({ success: true, message: 'Gallery item deleted from D1' });
  } catch (error) {
    console.error('Gallery DELETE error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to delete gallery item' }, { status: 500 });
  }
}
