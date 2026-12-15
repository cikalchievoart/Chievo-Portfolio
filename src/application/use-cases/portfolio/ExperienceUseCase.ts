import type { Experience } from '@domain/entities/Experience';
import { ValidationError } from '@domain/errors/ValidationError';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import type { ExperienceRepository } from '@domain/ports/ExperienceRepository';
import type { CreateExperienceDto, UpdateExperienceDto } from '../../dto/ExperienceDto';

function parseDetails(details: string[] | string | undefined, fallback?: string[] | string): string[] {
  const source = details ?? fallback;
  if (Array.isArray(source)) {
    return source.map((d) => String(d).trim()).filter(Boolean);
  }
  if (typeof source === 'string' && source.trim()) {
    return source
      .split('\n')
      .map((d) => d.trim())
      .filter(Boolean);
  }
  return [];
}

export class ExperienceUseCase {
  constructor(
    private readonly experienceRepo: ExperienceRepository,
    private readonly cacheRevalidator: CacheRevalidatorPort
  ) {}

  async getAll(): Promise<Experience[]> {
    return this.experienceRepo.findAll();
  }

  async create(dto: CreateExperienceDto): Promise<{ id: string }> {
    const role = (dto.role || 'Software Engineer').trim();
    const company = (dto.company || 'Tech Studio').trim();
    const period = (dto.period || '2025 - Present').trim();

    if (!role || !company || !period) {
      throw new ValidationError('Role, company, and period are required');
    }

    const id = await this.experienceRepo.create({
      id: dto.id || crypto.randomUUID(),
      role,
      company,
      type: dto.type || 'Full-time',
      period,
      duration: dto.duration || '1 yr',
      location: dto.location || 'Batam, ID',
      details: parseDetails(dto.details, dto.achievements),
      skills: Array.isArray(dto.skills) ? dto.skills : [],
      order: typeof dto.order === 'number' ? dto.order : 0,
    });

    this.cacheRevalidator.revalidatePortfolio();
    return { id };
  }

  async update(dto: UpdateExperienceDto): Promise<void> {
    if (!dto.id) {
      throw new ValidationError('Experience ID is required');
    }

    await this.experienceRepo.update(dto.id, {
      role: dto.role,
      company: dto.company,
      type: dto.type,
      period: dto.period,
      duration: dto.duration,
      location: dto.location,
      details: parseDetails(dto.details, dto.achievements),
      skills: Array.isArray(dto.skills) ? dto.skills : undefined,
      order: typeof dto.order === 'number' ? dto.order : undefined,
    });

    this.cacheRevalidator.revalidatePortfolio();
  }

  async delete(id: string | null): Promise<void> {
    if (!id) {
      throw new ValidationError('Experience ID is required');
    }
    await this.experienceRepo.delete(id);
    this.cacheRevalidator.revalidatePortfolio();
  }
}
