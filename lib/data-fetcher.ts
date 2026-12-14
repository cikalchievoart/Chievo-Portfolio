import { getDb } from '@/db';
import * as schema from '@/db/schema';
import { desc, asc } from 'drizzle-orm';
import {
  projectsData as defaultProjects,
  galleryData as defaultGallery,
  skillsData as defaultSkills,
  experienceData as defaultExperiences,
  profileData as defaultProfile,
  ProfileData,
} from '@/data/portfolioData';
import { Project, GalleryItem, Skill, ExperienceItem } from '@/types/portfolio';

/**
 * Dynamic Server-Side & API Data Fetchers
 * Directly queries Cloudflare D1 (SQLite) with automatic fallback to static defaults
 */

function isGameProject(p: Project): boolean {
  const title = (p.title || '').toLowerCase();
  const tags = (p.tags || []).map((t) => t.toLowerCase());
  return (
    title.startsWith('game') ||
    title.includes('vr') ||
    title.includes('simulator') ||
    tags.some((t) => t.includes('game') || t.includes('virtual reality') || t.includes('unity') || t.includes('simulation'))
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

export async function getDynamicProjects(): Promise<Project[]> {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.projects).orderBy(asc(schema.projects.order));
    if (rows && rows.length > 0) {
      const mapped: Project[] = rows.map((r) => {
        const staticMatch = defaultProjects.find((p) => p.id === r.id || p.title.toLowerCase() === r.title.toLowerCase());
        const resolvedImages = parseImages(r.images, r.imageUrl, staticMatch?.images);
        const resolvedModalType = staticMatch?.modalType || 'youtube';

        return {
          id: r.id,
          title: r.title,
          fullDescription: r.description,
          tags: Array.isArray(r.techStack) ? r.techStack : JSON.parse((r.techStack as any) || '[]'),
          images: resolvedImages,
          linkUrl: r.demoUrl || r.githubUrl || staticMatch?.linkUrl || undefined,
          embedUrl: r.demoUrl || staticMatch?.embedUrl || undefined,
          modalType: resolvedModalType,
          customText: staticMatch?.customText,
        };
      });

      return mapped.sort((a, b) => {
        const aGame = isGameProject(a);
        const bGame = isGameProject(b);
        if (aGame && !bGame) return -1;
        if (!aGame && bGame) return 1;
        return 0;
      });
    }
  } catch (err) {
    console.error('getDynamicProjects fallback to static:', err);
  }
  return [...defaultProjects].sort((a, b) => {
    const aGame = isGameProject(a);
    const bGame = isGameProject(b);
    if (aGame && !bGame) return -1;
    if (!aGame && bGame) return 1;
    return 0;
  });
}

export async function getDynamicGallery(): Promise<GalleryItem[]> {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.gallery).orderBy(asc(schema.gallery.order));
    if (rows && rows.length > 0) {
      return rows.map((r) => {
        const staticMatch = defaultGallery.find((g) => g.id === r.id || g.title.toLowerCase() === r.title.toLowerCase());
        const resolvedImages = parseImages(r.images, r.imageUrl, staticMatch?.images);

        return {
          id: r.id,
          title: r.title,
          images: resolvedImages,
          description: r.description || staticMatch?.description || r.title,
        };
      });
    }
  } catch (err) {
    console.error('getDynamicGallery fallback to static:', err);
  }
  return defaultGallery;
}

export async function getDynamicSkills(): Promise<Skill[]> {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.skills).orderBy(asc(schema.skills.order));
    if (rows && rows.length > 0) {
      return rows.map((r) => ({
        name: r.name,
        desc: r.category,
        icon: r.iconName || 'fa-solid fa-code',
      }));
    }
  } catch (err) {
    console.error('getDynamicSkills fallback to static:', err);
  }
  return defaultSkills;
}

export async function getDynamicExperiences(): Promise<ExperienceItem[]> {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.experiences).orderBy(asc(schema.experiences.order));
    if (rows && rows.length > 0) {
      return rows.map((r) => ({
        company: r.company,
        role: r.role,
        type: 'Full-time',
        period: r.period,
        duration: '1 yr',
        location: 'Batam, ID',
        details: Array.isArray(r.achievements) ? r.achievements : JSON.parse((r.achievements as any) || '[]'),
        skills: ['Unity 3D', 'C#'],
      }));
    }
  } catch (err) {
    console.error('getDynamicExperiences fallback to static:', err);
  }
  return defaultExperiences;
}

export async function getDynamicProfile(): Promise<ProfileData> {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.users).limit(1);
    if (rows && rows.length > 0) {
      return {
        ...defaultProfile,
        name: defaultProfile.name,
        bio: defaultProfile.bio,
        avatarUrl: defaultProfile.avatarUrl,
        headlineRoles: defaultProfile.headlineRoles,
        status: defaultProfile.status,
      };
    }
  } catch (err) {
    console.error('getDynamicProfile fallback to static:', err);
  }
  return defaultProfile;
}
