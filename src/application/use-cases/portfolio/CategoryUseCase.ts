import type { Category, CategorySection } from '@domain/entities/Category';
import { ValidationError } from '@domain/errors/ValidationError';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import type { CategoryRepository } from '@domain/ports/CategoryRepository';
import { SlugValueObject } from '@domain/value-objects/SlugValueObject';
import type { CreateCategoryDto, UpdateCategoryDto } from '../../dto/CategoryDto';

const VALID_SECTIONS: CategorySection[] = ['projects', 'skills', 'gallery', 'experience'];

function normalizeSection(raw?: string): CategorySection {
  if (raw && VALID_SECTIONS.includes(raw as CategorySection)) {
    return raw as CategorySection;
  }
  throw new ValidationError('Section must be one of: projects, skills, gallery, experience');
}

export class CategoryUseCase {
  constructor(
    private readonly categoryRepo: CategoryRepository,
    private readonly cacheRevalidator: CacheRevalidatorPort
  ) {}

  async getAll(section?: string | null): Promise<Category[]> {
    if (section && VALID_SECTIONS.includes(section as CategorySection)) {
      return this.categoryRepo.findBySection(section as CategorySection);
    }
    return this.categoryRepo.findAll();
  }

  async create(dto: CreateCategoryDto): Promise<{ id: string }> {
    const name = (dto.name || '').trim();
    if (!name) {
      throw new ValidationError('Category name is required');
    }

    const section = normalizeSection(dto.section);
    const slug = (dto.slug || '').trim() || SlugValueObject.create(`${section}-${name}`, 'cat');

    const id = await this.categoryRepo.create({
      id: dto.id || crypto.randomUUID(),
      name,
      slug,
      section,
      description: dto.description?.trim() || '',
      order: typeof dto.order === 'number' ? dto.order : 0,
    });

    this.cacheRevalidator.revalidatePortfolio();
    return { id };
  }

  async update(dto: UpdateCategoryDto): Promise<void> {
    if (!dto.id) {
      throw new ValidationError('Category ID is required for update');
    }

    const patch: Partial<Category> = {};
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (!name) throw new ValidationError('Category name cannot be empty');
      patch.name = name;
    }
    if (dto.section !== undefined) {
      patch.section = normalizeSection(dto.section);
    }
    if (dto.slug !== undefined && dto.slug.trim()) {
      patch.slug = dto.slug.trim();
    }
    if (dto.description !== undefined) {
      patch.description = dto.description.trim();
    }
    if (typeof dto.order === 'number') {
      patch.order = dto.order;
    }

    await this.categoryRepo.update(dto.id, patch);
    this.cacheRevalidator.revalidatePortfolio();
  }

  async delete(id: string | null): Promise<void> {
    if (!id) {
      throw new ValidationError('Category ID is required');
    }
    await this.categoryRepo.delete(id);
    this.cacheRevalidator.revalidatePortfolio();
  }
}
