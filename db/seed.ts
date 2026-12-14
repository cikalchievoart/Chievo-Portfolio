import { getDb } from './index';
import * as schema from './schema';
import { projectsData, galleryData, skillsData } from '../data/portfolioData';

export async function seedDatabase(d1Binding?: D1Database) {
  const db = getDb(d1Binding);

  console.log('🌱 Starting Cloudflare D1 Database seeding...');

  // 1. Seed Projects
  for (let i = 0; i < projectsData.length; i++) {
    const p = projectsData[i];
    const slug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    await db.insert(schema.projects).values({
      title: p.title,
      slug: slug || `project-${i + 1}`,
      description: p.description,
      details: p.details,
      techStack: p.techStack,
      imageUrl: p.imageUrl,
      demoUrl: p.demoUrl,
      githubUrl: p.githubUrl,
      featured: p.featured,
      order: i + 1,
    }).onConflictDoNothing();
  }
  console.log(`✅ Projects seeded (${projectsData.length} entries)`);

  // 2. Seed Gallery
  for (let i = 0; i < galleryData.length; i++) {
    const g = galleryData[i];
    await db.insert(schema.gallery).values({
      title: g.title,
      category: g.category,
      dimensions: g.dimensions,
      imageUrl: g.imageUrl,
      aspectRatio: g.aspectRatio,
      order: i + 1,
    }).onConflictDoNothing();
  }
  console.log(`✅ Gallery seeded (${galleryData.length} entries)`);

  // 3. Seed Skills
  for (let i = 0; i < skillsData.length; i++) {
    const s = skillsData[i];
    await db.insert(schema.skills).values({
      name: s.name,
      category: s.category,
      proficiency: s.proficiency,
      iconName: s.iconName,
      order: i + 1,
    }).onConflictDoNothing();
  }
  console.log(`✅ Skills seeded (${skillsData.length} entries)`);

  console.log('🎉 Cloudflare D1 Database seeding completed successfully.');
}
