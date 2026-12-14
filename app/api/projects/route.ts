import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/db';
import * as schema from '@/db/schema';
import { eq, desc, asc } from 'drizzle-orm';
import { projectsData } from '@/data/portfolioData';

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

function isGameProject(p: any): boolean {
  const title = (p.title || '').toLowerCase();
  const tags = (Array.isArray(p.tags) ? p.tags : []).map((t: string) => t.toLowerCase());
  return (
    title.startsWith('game') ||
    title.includes('vr') ||
    title.includes('simulator') ||
    tags.some((t: string) => t.includes('game') || t.includes('virtual reality') || t.includes('unity') || t.includes('simulation'))
  );
}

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
  return ['/images/mahakarya1.png'];
}

export async function GET() {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.projects).orderBy(asc(schema.projects.order));

    if (rows && rows.length > 0) {
      const data = rows.map((r) => {
        const staticMatch = projectsData.find((p) => p.id === r.id || p.title.toLowerCase() === r.title.toLowerCase());
        const resolvedImages = parseImages(r.images, r.imageUrl, staticMatch?.images);

        return {
          id: r.id,
          title: r.title,
          fullDescription: r.description,
          tags: Array.isArray(r.techStack) ? r.techStack : JSON.parse((r.techStack as any) || '[]'),
          images: resolvedImages,
          linkUrl: r.demoUrl || r.githubUrl || staticMatch?.linkUrl || undefined,
          embedUrl: r.demoUrl || staticMatch?.embedUrl || undefined,
          modalType: (staticMatch?.modalType || 'youtube') as any,
          featured: r.featured,
          order: r.order,
        };
      }).sort((a, b) => {
        const aGame = isGameProject(a);
        const bGame = isGameProject(b);
        if (aGame && !bGame) return -1;
        if (!aGame && bGame) return 1;
        return (a.order ?? 0) - (b.order ?? 0);
      });

      return NextResponse.json({ success: true, data });
    }

    // Default static fallback if database is not yet seeded
    const fallbackSorted = [...projectsData].sort((a, b) => {
      const aGame = isGameProject(a);
      const bGame = isGameProject(b);
      if (aGame && !bGame) return -1;
      if (!aGame && bGame) return 1;
      return 0;
    });
    return NextResponse.json({ success: true, data: fallbackSorted });
  } catch (error) {
    console.error('Projects GET error:', error);
    return NextResponse.json({ success: true, data: projectsData });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    const id = body.id || crypto.randomUUID();
    const title = body.title || 'Untitled Project';
    const slug = (body.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);
    const description = body.fullDescription || body.description || '';
    const techStack = Array.isArray(body.tags) ? body.tags : (body.tags ? body.tags.split(',').map((t: string) => t.trim()) : ['General']);
    const imagesList = Array.isArray(body.images) && body.images.length > 0
      ? body.images
      : (body.imageUrl ? [body.imageUrl] : ['/images/mahakarya1.png']);
    const imageUrl = imagesList[0];
    const demoUrl = body.linkUrl || body.embedUrl || null;

    await db.insert(schema.projects).values({
      id,
      title,
      slug,
      description,
      details: description,
      techStack,
      imageUrl,
      images: imagesList,
      demoUrl,
      githubUrl: null,
      featured: Boolean(body.featured),
      order: body.order || 0,
    });

    return NextResponse.json({ success: true, message: 'Project created in D1', id }, { status: 201 });
  } catch (error) {
    console.error('Projects POST error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to create project' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();
    const { id, title, fullDescription, description, tags, imageUrl, images, linkUrl, embedUrl, featured, order } = body;

    if (!id) {
      return NextResponse.json({ error: 'Project ID is required for update' }, { status: 400 });
    }

    const techStack = Array.isArray(tags) ? tags : (tags ? tags.split(',').map((t: string) => t.trim()) : undefined);
    const imagesList = Array.isArray(images) && images.length > 0
      ? images
      : (imageUrl ? [imageUrl] : undefined);
    const coverUrl = imagesList ? imagesList[0] : imageUrl;

    await db.update(schema.projects)
      .set({
        title: title || undefined,
        description: fullDescription || description || undefined,
        details: fullDescription || description || undefined,
        techStack: techStack || undefined,
        imageUrl: coverUrl || undefined,
        images: imagesList || undefined,
        demoUrl: linkUrl || embedUrl || undefined,
        featured: typeof featured === 'boolean' ? featured : undefined,
        order: typeof order === 'number' ? order : undefined,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.projects.id, id));

    return NextResponse.json({ success: true, message: 'Project updated successfully in D1' });
  } catch (error) {
    console.error('Projects PUT error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to update project' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    await db.delete(schema.projects).where(eq(schema.projects.id, id));

    return NextResponse.json({ success: true, message: 'Project deleted from D1' });
  } catch (error) {
    console.error('Projects DELETE error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to delete project' }, { status: 500 });
  }
}
