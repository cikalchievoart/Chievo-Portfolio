import type { Project } from '@domain/entities/Project';
import { ValidationError } from '@domain/errors/ValidationError';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import type { ProjectRepository } from '@domain/ports/ProjectRepository';
import { MediaListValueObject } from '@domain/value-objects/MediaListValueObject';
import type { CreateProjectDto, UpdateProjectDto } from '../../dto/ProjectDto';

export class ProjectUseCase {
  constructor(
    private readonly projectRepo: ProjectRepository,
    private readonly cacheRevalidator: CacheRevalidatorPort
  ) {}

  async getAll(): Promise<Project[]> {
    return this.projectRepo.findAll();
  }

  async create(dto: CreateProjectDto): Promise<{ id: string }> {
    const title = (dto.title || 'Untitled Project').trim();
    const tags = Array.isArray(dto.tags)
      ? dto.tags.map((t) => t.trim()).filter(Boolean)
      : dto.tags
      ? dto.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : ['General'];

    const images = MediaListValueObject.parseImages(
      dto.images,
      dto.imageUrl,
      [],
      '/images/mahakarya1.png'
    );

    const id = await this.projectRepo.create({
      id: dto.id || crypto.randomUUID(),
      title,
      category: dto.category || 'IT & Software',
      fullDescription: dto.fullDescription || dto.description || '',
      tags,
      images,
      linkUrl: dto.linkUrl,
      embedUrl: dto.embedUrl,
      modalType: dto.modalType || 'youtube',
      customText: dto.customText,
      featured: Boolean(dto.featured),
      order: dto.order ?? 0,
    });

    this.cacheRevalidator.revalidatePortfolio();
    return { id };
  }

  async update(dto: UpdateProjectDto): Promise<void> {
    if (!dto.id) {
      throw new ValidationError('Project ID is required for update');
    }

    const tags = Array.isArray(dto.tags)
      ? dto.tags.map((t) => t.trim()).filter(Boolean)
      : dto.tags
      ? dto.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : undefined;

    const images =
      Array.isArray(dto.images) && dto.images.length > 0
        ? dto.images
        : dto.imageUrl
        ? [dto.imageUrl]
        : undefined;

    await this.projectRepo.update(dto.id, {
      title: dto.title,
      category: dto.category,
      fullDescription: dto.fullDescription || dto.description,
      tags,
      images,
      linkUrl: dto.linkUrl,
      embedUrl: dto.embedUrl,
      modalType: dto.modalType,
      customText: dto.customText,
      featured: typeof dto.featured === 'boolean' ? dto.featured : undefined,
      order: typeof dto.order === 'number' ? dto.order : undefined,
    });

    this.cacheRevalidator.revalidatePortfolio();
  }

  async delete(id: string | null): Promise<void> {
    if (!id) {
      throw new ValidationError('Project ID is required');
    }
    await this.projectRepo.delete(id);
    this.cacheRevalidator.revalidatePortfolio();
  }
}
