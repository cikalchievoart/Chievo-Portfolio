import { asc, eq } from 'drizzle-orm';
import type { Project } from '@domain/entities/Project';
import type { ProjectRepository } from '@domain/ports/ProjectRepository';
import { SlugValueObject } from '@domain/value-objects/SlugValueObject';
import { defaultProjects } from '../../../seed/DefaultPortfolioSeed';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { ProjectMapper } from '../mappers/ProjectMapper';

export class DrizzleProjectRepository implements ProjectRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  private async ensureSeeded(): Promise<void> {
    const existing = await this.db
      .select({ id: schema.projects.id })
      .from(schema.projects)
      .limit(1);

    if (existing.length === 0) {
      await this.replaceAll(defaultProjects);
    }
  }

  async findAll(): Promise<Project[]> {
    const rows = await this.db
      .select()
      .from(schema.projects)
      .orderBy(asc(schema.projects.order), asc(schema.projects.createdAt));

    if (rows.length === 0) {
      return defaultProjects;
    }

    return rows.map(ProjectMapper.toDomain);
  }

  async create(project: Project): Promise<string> {
    await this.ensureSeeded();
    const id = project.id || crypto.randomUUID();
    const slug = SlugValueObject.create(project.title, 'project', id.slice(0, 6));
    const images = project.images.length > 0 ? project.images : ['/images/mahakarya1.png'];
    const now = new Date().toISOString();

    await this.db.insert(schema.projects).values({
      id,
      title: project.title,
      slug,
      category: project.category || 'IT & Software',
      description: project.fullDescription,
      details: project.fullDescription,
      techStack: project.tags,
      imageUrl: images[0],
      images,
      demoUrl: project.embedUrl?.trim() || null,
      githubUrl: project.linkUrl?.trim() || null,
      modalType: project.modalType || 'youtube',
      customText: project.customText || null,
      featured: Boolean(project.featured),
      order: project.order ?? 0,
      createdAt: now,
      updatedAt: now,
    });

    return id;
  }

  async update(id: string, patch: Partial<Project>): Promise<void> {
    await this.ensureSeeded();
    const updateData: Partial<typeof schema.projects.$inferInsert> = {
      updatedAt: new Date().toISOString(),
    };

    if (patch.title !== undefined) updateData.title = patch.title;
    if (patch.category !== undefined) updateData.category = patch.category;
    if (patch.fullDescription !== undefined) {
      updateData.description = patch.fullDescription;
      updateData.details = patch.fullDescription;
    }
    if (patch.tags !== undefined) updateData.techStack = patch.tags;
    if (patch.images !== undefined) {
      updateData.images = patch.images;
      updateData.imageUrl = patch.images[0] || '/images/mahakarya1.png';
    }
    if (patch.embedUrl !== undefined) {
      updateData.demoUrl = patch.embedUrl.trim() || null;
    }
    if (patch.linkUrl !== undefined) {
      updateData.githubUrl = patch.linkUrl.trim() || null;
    }
    if (patch.modalType !== undefined) updateData.modalType = patch.modalType;
    if (patch.customText !== undefined) {
      updateData.customText = patch.customText || null;
    }
    if (patch.featured !== undefined) updateData.featured = patch.featured;
    if (patch.order !== undefined) updateData.order = patch.order;

    await this.db
      .update(schema.projects)
      .set(updateData)
      .where(eq(schema.projects.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.ensureSeeded();
    await this.db.delete(schema.projects).where(eq(schema.projects.id, id));
  }

  async replaceAll(projects: Project[]): Promise<void> {
    await this.db.delete(schema.projects);
    const now = new Date().toISOString();
    for (let i = 0; i < projects.length; i++) {
      const p = projects[i];
      const id = p.id || crypto.randomUUID();
      const slug = p.slug || SlugValueObject.create(p.title, `project-${i + 1}`, id.slice(0, 6));
      const images = p.images.length > 0 ? p.images : ['/images/mahakarya1.png'];

      await this.db.insert(schema.projects).values({
        id,
        title: p.title,
        slug,
        category: p.category || 'IT & Software',
        description: p.fullDescription,
        details: p.fullDescription,
        techStack: p.tags,
        imageUrl: images[0],
        images,
        demoUrl: p.embedUrl?.trim() || null,
        githubUrl: p.linkUrl?.trim() || null,
        modalType: p.modalType || 'youtube',
        customText: p.customText || null,
        featured: Boolean(p.featured ?? i < 4),
        order: p.order ?? i + 1,
        createdAt: now,
        updatedAt: now,
      });
    }
  }
}
