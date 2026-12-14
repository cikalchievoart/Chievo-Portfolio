import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/db';
import * as schema from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { experienceData } from '@/data/portfolioData';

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
  try {
    const db = getDb();
    const rows = await db.select().from(schema.experiences).orderBy(asc(schema.experiences.order));

    if (rows && rows.length > 0) {
      const data = rows.map((r) => ({
        id: r.id,
        company: r.company,
        role: r.role,
        type: 'Full-time',
        period: r.period,
        duration: '1 yr',
        location: r.description.includes('·') ? r.description.split('·')[1].trim() : 'Batam, ID',
        details: Array.isArray(r.achievements) ? r.achievements : JSON.parse((r.achievements as any) || '[]'),
        skills: ['Unity 3D', 'C#'],
      }));
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json({ success: true, data: experienceData });
  } catch (error) {
    console.error('Experience GET error:', error);
    return NextResponse.json({ success: true, data: experienceData });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    const id = body.id || crypto.randomUUID();
    const role = body.role || 'Software Engineer';
    const company = body.company || 'Tech Studio';
    const period = body.period || '2025 - Present';
    const description = body.description || `${body.type || 'Full-time'} · ${body.location || 'Batam, ID'}`;
    const achievements = Array.isArray(body.details)
      ? body.details
      : Array.isArray(body.achievements)
      ? body.achievements
      : (body.details ? String(body.details).split('\n').map((d: string) => d.trim()).filter(Boolean) : []);

    if (!role || !company || !period) {
      return NextResponse.json({ error: 'Role, company, and period are required' }, { status: 400 });
    }

    await db.insert(schema.experiences).values({
      id,
      role,
      company,
      period,
      description,
      achievements,
      order: typeof body.order === 'number' ? body.order : 0,
    });

    return NextResponse.json({ success: true, message: 'Experience created in D1', id }, { status: 201 });
  } catch (error) {
    console.error('Experience POST error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to create experience' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    if (!body.id) {
      return NextResponse.json({ error: 'Experience ID is required' }, { status: 400 });
    }

    const description = body.description || `${body.type || 'Full-time'} · ${body.location || 'Batam, ID'}`;
    const achievements = Array.isArray(body.details)
      ? body.details
      : Array.isArray(body.achievements)
      ? body.achievements
      : (body.details ? String(body.details).split('\n').map((d: string) => d.trim()).filter(Boolean) : []);

    await db
      .update(schema.experiences)
      .set({
        role: body.role || undefined,
        company: body.company || undefined,
        period: body.period || undefined,
        description,
        achievements,
        order: typeof body.order === 'number' ? body.order : undefined,
      })
      .where(eq(schema.experiences.id, body.id));

    return NextResponse.json({ success: true, message: 'Experience updated in D1' });
  } catch (error) {
    console.error('Experience PUT error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to update experience' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Experience ID is required' }, { status: 400 });
    }

    await db.delete(schema.experiences).where(eq(schema.experiences.id, id));

    return NextResponse.json({ success: true, message: 'Experience deleted from D1' });
  } catch (error) {
    console.error('Experience DELETE error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to delete experience' }, { status: 500 });
  }
}
