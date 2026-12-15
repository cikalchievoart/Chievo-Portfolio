import { asc, eq } from 'drizzle-orm';
import type { Project } from '@domain/entities/Project';
import type { ProjectRepository } from '@domain/ports/ProjectRepository';
import { ProjectOrderingDomainService } from '@domain/services/ProjectOrderingDomainService';
import { SlugValueObject } from '@domain/value-objects/SlugValueObject';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { ProjectMapper } from '../mappers/ProjectMapper';
import { defaultProjects } from '../../../seed/DefaultPortfolioSeed';

export class DrizzleProjectRepository implements ProjectRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  async findAll(): Promise<Project[]> {
    try {
      const rows = await this.db
        .select()
        .from(schema.projects)
        .orderBy(asc(schema.projects.order));

      if (rows && rows.length > 0) {
        return ProjectOrderingDomainService.sort(rows.map(ProjectMapper.toDomain));
      }
    } catch (error) {
      console.error('DrizzleProjectRepository.findAll fallback to defaults:', error);
    }
    return ProjectOrderingDomainService.sort(defaultProjects);
  }

  async create(project: Project): Promise<string> {
    const id = project.id || crypto.randomUUID();
    const slug =
      project.slug || SlugValueObject.create(project.title, 'project', Date.now().toString(36));
    const images = project.images.length > 0 ? project.images : ['/images/mahakarya1.png'];

    await this.db.insert(schema.projects).values({
      id,
      title: project.title,
      slug,
      description: project.fullDescription,
      details: project.fullDescription,
      techStack: project.tags,
      imageUrl: images[0],
      images,
      demoUrl: project.linkUrl || project.embedUrl || null,
      githubUrl: null,
      modalType: project.modalType || 'youtube',
      customText: project.customText || null,
      featured: Boolean(project.featured),
      order: project.order ?? 0,
    });

    return id;
  }

  async update(id: string, patch: Partial<Project>): Promise<void> {
    const imagesList =
      Array.isArray(patch.images) && patch.images.length > 0 ? patch.images : undefined;

    await this.db
      .update(schema.projects)
      .set({
        title: patch.title || undefined,
        description: patch.fullDescription || undefined,
        details: patch.fullDescription || undefined,
        techStack: patch.tags || undefined,
        imageUrl: imagesList ? imagesList[0] : undefined,
        images: imagesList,
        demoUrl: patch.linkUrl || patch.embedUrl || undefined,
        modalType: patch.modalType || undefined,
        customText: patch.customText || undefined,
        featured: typeof patch.featured === 'boolean' ? patch.featured : undefined,
        order: typeof patch.order === 'number' ? patch.order : undefined,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.projects.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(schema.projects).where(eq(schema.projects.id, id));
  }

  async replaceAll(projects: Project[]): Promise<void> {
    await this.db.delete(schema.projects);
    for (let i = 0; i < projects.length; i++) {
      const p = projects[i];
      const slug = SlugValueObject.create(p.title, `project-${i + 1}`);
      const images = p.images.length > 0 ? p.images : ['/images/mahakarya1.png'];

      await this.db.insert(schema.projects).values({
        id: p.id,
        title: p.title,
        slug,
        description: p.fullDescription,
        details: p.fullDescription,
        techStack: p.tags,
        imageUrl: images[0],
        images,
        demoUrl: p.embedUrl || p.linkUrl || null,
        githubUrl: null,
        modalType: p.modalType || 'youtube',
        customText: p.customText || null,
        featured: i < 4,
        order: i + 1,
      });
    }
  }
}
