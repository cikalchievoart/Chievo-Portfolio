import type { Project, ProjectModalType } from '@domain/entities/Project';
import { defaultProjects } from '../../../seed/DefaultPortfolioSeed';
import type { ProjectRow } from '../DrizzleSchema';

export class ProjectMapper {
  static toDomain(row: ProjectRow): Project {
    const staticMatch = defaultProjects.find((p) => p.id === row.id || p.title === row.title);

    let parsedImages: string[] = [];
    if (Array.isArray(row.images) && row.images.length > 0) {
      parsedImages = row.images;
    } else if (typeof row.images === 'string') {
      try {
        const arr = JSON.parse(row.images);
        if (Array.isArray(arr)) parsedImages = arr;
      } catch {
        // Ignore malformed JSON
      }
    }

    if (parsedImages.length === 0 && row.imageUrl) {
      parsedImages = [row.imageUrl];
    }

    let parsedTags: string[] = [];
    if (Array.isArray(row.techStack)) {
      parsedTags = row.techStack;
    } else if (typeof row.techStack === 'string') {
      try {
        const arr = JSON.parse(row.techStack);
        if (Array.isArray(arr)) parsedTags = arr;
      } catch {
        // Ignore malformed JSON
      }
    }

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      category: row.category || staticMatch?.category || 'IT & Software',
      images: parsedImages,
      fullDescription: row.details || row.description || staticMatch?.fullDescription || '',
      tags: parsedTags,
      linkUrl: row.githubUrl || undefined,
      embedUrl: row.demoUrl || undefined,
      modalType: (row.modalType as ProjectModalType) || staticMatch?.modalType || 'youtube',
      customText: row.customText || undefined,
      featured: Boolean(row.featured),
      order: row.order ?? staticMatch?.order ?? 0,
    };
  }
}
