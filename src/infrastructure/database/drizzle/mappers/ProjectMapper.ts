import type { Project, ProjectModalType } from '@domain/entities/Project';
import { MediaListValueObject } from '@domain/value-objects/MediaListValueObject';
import type { ProjectRow } from '../DrizzleSchema';
import { defaultProjects } from '../../../seed/DefaultPortfolioSeed';

function parseStringArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((v) => String(v));
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map((v) => String(v)) : [];
    } catch {
      return raw.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

export class ProjectMapper {
  public static toDomain(row: ProjectRow): Project {
    const staticMatch = defaultProjects.find(
      (p) => p.id === row.id || p.title.toLowerCase() === row.title.toLowerCase()
    );
    const resolvedImages = MediaListValueObject.parseImages(
      row.images,
      row.imageUrl,
      staticMatch?.images,
      '/images/mahakarya1.png'
    );
    const modalType = (row.modalType || staticMatch?.modalType || 'youtube') as ProjectModalType;

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      fullDescription: row.description,
      tags: parseStringArray(row.techStack),
      images: resolvedImages,
      linkUrl: row.demoUrl || row.githubUrl || staticMatch?.linkUrl || undefined,
      embedUrl: row.demoUrl || staticMatch?.embedUrl || undefined,
      modalType,
      customText: row.customText || staticMatch?.customText || undefined,
      featured: row.featured,
      order: row.order,
    };
  }
}
