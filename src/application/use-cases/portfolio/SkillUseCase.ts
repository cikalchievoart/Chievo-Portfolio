import type { Skill } from '@domain/entities/Skill';
import { ValidationError } from '@domain/errors/ValidationError';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import type { SkillRepository } from '@domain/ports/SkillRepository';
import type { CreateSkillDto, UpdateSkillDto } from '../../dto/SkillDto';

export class SkillUseCase {
  constructor(
    private readonly skillRepo: SkillRepository,
    private readonly cacheRevalidator: CacheRevalidatorPort
  ) {}

  async getAll(): Promise<Skill[]> {
    return this.skillRepo.findAll();
  }

  async create(dto: CreateSkillDto): Promise<{ id: string }> {
    const category = (dto.category || 'IT & Systems').trim();
    const desc = (dto.desc ?? category).trim() || category;
    const id = await this.skillRepo.create({
      id: dto.id || crypto.randomUUID(),
      name: (dto.name || 'New Skill').trim(),
      desc,
      category,
      proficiency: Number(dto.proficiency) || 80,
      icon: dto.icon || dto.iconName || 'fa-solid fa-code',
      order: dto.order ?? 0,
    });

    this.cacheRevalidator.revalidatePortfolio();
    return { id };
  }

  async update(dto: UpdateSkillDto): Promise<void> {
    if (!dto.id && !dto.name) {
      throw new ValidationError('Skill ID or name is required');
    }

    const patch: Partial<Skill> = {
      name: dto.name !== undefined ? dto.name.trim() : undefined,
      desc: dto.desc !== undefined ? dto.desc.trim() : undefined,
      category: dto.category !== undefined ? dto.category.trim() : undefined,
      proficiency: dto.proficiency !== undefined ? Number(dto.proficiency) : undefined,
      icon: dto.icon || dto.iconName,
      order: dto.order,
    };

    if (dto.id) {
      await this.skillRepo.updateById(dto.id, patch);
    } else if (dto.name) {
      await this.skillRepo.updateByName(dto.name, patch);
    }

    this.cacheRevalidator.revalidatePortfolio();
  }

  async delete(id: string | null, name: string | null): Promise<void> {
    if (id) {
      await this.skillRepo.deleteById(id);
    } else if (name) {
      await this.skillRepo.deleteByName(name);
    } else {
      throw new ValidationError('Skill ID or Name is required');
    }
    this.cacheRevalidator.revalidatePortfolio();
  }
}
