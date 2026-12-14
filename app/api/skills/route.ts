import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/db';
import * as schema from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { skillsData } from '@/data/portfolioData';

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
  try {
    const db = getDb();
    const rows = await db.select().from(schema.skills).orderBy(asc(schema.skills.order));

    if (rows && rows.length > 0) {
      const data = rows.map((r) => ({
        id: r.id,
        name: r.name,
        desc: r.category,
        category: r.category,
        proficiency: r.proficiency,
        icon: r.iconName || 'fa-solid fa-code',
        iconName: r.iconName || 'fa-solid fa-code',
      }));
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json({ success: true, data: skillsData });
  } catch (error) {
    console.error('Skills GET error:', error);
    return NextResponse.json({ success: true, data: skillsData });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    const id = body.id || crypto.randomUUID();
    const name = body.name || 'New Skill';
    const category = body.category || body.desc || 'General';
    const proficiency = Number(body.proficiency) || 80;
    const iconName = body.icon || body.iconName || 'fa-solid fa-code';

    await db.insert(schema.skills).values({
      id,
      name,
      category,
      proficiency,
      iconName,
      order: body.order || 0,
    });

    return NextResponse.json({ success: true, message: 'Skill created in D1', id }, { status: 201 });
  } catch (error) {
    console.error('Skills POST error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to create skill' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    if (!body.id && !body.name) {
      return NextResponse.json({ error: 'Skill ID or name is required' }, { status: 400 });
    }

    const category = body.category || body.desc || 'General';
    const proficiency = Number(body.proficiency) || 80;
    const iconName = body.icon || body.iconName || 'fa-solid fa-code';

    if (body.id) {
      await db
        .update(schema.skills)
        .set({
          name: body.name,
          category,
          proficiency,
          iconName,
        })
        .where(eq(schema.skills.id, body.id));
    } else {
      await db
        .update(schema.skills)
        .set({
          category,
          proficiency,
          iconName,
        })
        .where(eq(schema.skills.name, body.name));
    }

    return NextResponse.json({ success: true, message: 'Skill updated in D1' });
  } catch (error) {
    console.error('Skills PUT error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to update skill' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const name = searchParams.get('name');

    if (id) {
      await db.delete(schema.skills).where(eq(schema.skills.id, id));
    } else if (name) {
      await db.delete(schema.skills).where(eq(schema.skills.name, name));
    } else {
      return NextResponse.json({ error: 'Skill ID or Name is required' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'Skill deleted from D1' });
  } catch (error) {
    console.error('Skills DELETE error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to delete skill' }, { status: 500 });
  }
}
