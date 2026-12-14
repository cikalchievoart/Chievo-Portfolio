import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb } from '@/db';
import * as schema from '@/db/schema';
import { projectsData, galleryData, skillsData, experienceData } from '@/data/portfolioData';
import { verifyJWTToken } from '@/lib/auth';

/**
 * @swagger
 * /api/db/seed:
 *   post:
 *     summary: Seed initial portfolio data into Cloudflare D1 SQLite database
 *     description: Synchronizes projects, multi-image arrays, gallery items, skills matrix, and work experiences from static data into D1
 *     tags:
 *       - Database Synchronization
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Database seeded and synchronized successfully
 */
export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get('jwt_token')?.value;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : cookieToken;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const payload = await verifyJWTToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();

    // 1. Reset & Sync Projects with full multi-image arrays
    await db.delete(schema.projects);
    for (let i = 0; i < projectsData.length; i++) {
      const p = projectsData[i];
      const slug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const coverUrl = p.images?.[0] || '/images/mahakarya1.png';

      await db.insert(schema.projects).values({
        id: p.id,
        title: p.title,
        slug: slug || `project-${i + 1}`,
        description: p.fullDescription,
        details: p.fullDescription,
        techStack: p.tags,
        imageUrl: coverUrl,
        images: p.images,
        demoUrl: p.embedUrl || p.linkUrl || null,
        githubUrl: null,
        featured: i < 4,
        order: i + 1,
      });
    }

    // 2. Reset & Sync Gallery with full multi-image arrays
    await db.delete(schema.gallery);
    for (let i = 0; i < galleryData.length; i++) {
      const g = galleryData[i];
      const imgUrl = g.images?.[0] || '/images/background1.jpg';

      await db.insert(schema.gallery).values({
        id: g.id,
        title: g.title,
        description: g.description,
        category: 'Exhibition',
        dimensions: '1920x1080',
        imageUrl: imgUrl,
        images: g.images,
        aspectRatio: '16/9',
        order: i + 1,
      });
    }

    // 3. Reset & Sync Skills
    await db.delete(schema.skills);
    for (let i = 0; i < skillsData.length; i++) {
      const s = skillsData[i];
      await db.insert(schema.skills).values({
        name: s.name,
        category: s.desc || 'General',
        proficiency: 85,
        iconName: s.icon,
        order: i + 1,
      });
    }

    // 4. Reset & Sync Experiences
    await db.delete(schema.experiences);
    for (let i = 0; i < experienceData.length; i++) {
      const exp = experienceData[i];
      await db.insert(schema.experiences).values({
        role: exp.role,
        company: exp.company,
        period: exp.period,
        description: `${exp.type} · ${exp.location}`,
        achievements: exp.details,
        order: i + 1,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Cloudflare D1 Database synchronized successfully! All projects, multi-image arrays, and gallery captures are now live.',
      summary: {
        projectsCount: projectsData.length,
        galleryCount: galleryData.length,
        skillsCount: skillsData.length,
        experiencesCount: experienceData.length,
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Database seed failed' },
      { status: 500 }
    );
  }
}
