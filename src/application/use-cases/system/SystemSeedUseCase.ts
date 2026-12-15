import type { Category } from '@domain/entities/Category';
import type { Experience } from '@domain/entities/Experience';
import type { GalleryItem } from '@domain/entities/GalleryItem';
import type { Profile } from '@domain/entities/Profile';
import type { Project } from '@domain/entities/Project';
import type { Skill } from '@domain/entities/Skill';
import { UnauthorizedError } from '@domain/errors/UnauthorizedError';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import type { CategoryRepository } from '@domain/ports/CategoryRepository';
import type { ExperienceRepository } from '@domain/ports/ExperienceRepository';
import type { GalleryRepository } from '@domain/ports/GalleryRepository';
import type { ProfileRepository } from '@domain/ports/ProfileRepository';
import type { ProjectRepository } from '@domain/ports/ProjectRepository';
import type { SkillRepository } from '@domain/ports/SkillRepository';
import type { TokenServicePort } from '@domain/ports/TokenServicePort';

export interface SeedDataset {
  projects: Project[];
  gallery: GalleryItem[];
  skills: Skill[];
  experiences: Experience[];
  categories: Category[];
  profile: Profile;
}

export interface SeedSummary {
  projectsCount: number;
  galleryCount: number;
  skillsCount: number;
  experiencesCount: number;
  categoriesCount: number;
}

export class SystemSeedUseCase {
  constructor(
    private readonly projectRepo: ProjectRepository,
    private readonly galleryRepo: GalleryRepository,
    private readonly skillRepo: SkillRepository,
    private readonly experienceRepo: ExperienceRepository,
    private readonly profileRepo: ProfileRepository,
    private readonly cacheRevalidator: CacheRevalidatorPort,
    private readonly tokenService: TokenServicePort,
    private readonly dataset: SeedDataset,
    private readonly categoryRepo?: CategoryRepository
  ) {}

  async execute(token: string | null, skipAuth = false): Promise<SeedSummary> {
    if (!skipAuth) {
      if (!token) throw new UnauthorizedError('Unauthorized');
      const session = await this.tokenService.verify(token);
      if (!session) throw new UnauthorizedError('Unauthorized');
    }

    if (this.categoryRepo) {
      await this.categoryRepo.replaceAll(this.dataset.categories);
    }
    await this.projectRepo.replaceAll(this.dataset.projects);
    await this.galleryRepo.replaceAll(this.dataset.gallery);
    await this.skillRepo.replaceAll(this.dataset.skills);
    await this.experienceRepo.replaceAll(this.dataset.experiences);
    await this.profileRepo.upsert(this.dataset.profile);

    this.cacheRevalidator.revalidatePortfolio();

    return {
      projectsCount: this.dataset.projects.length,
      galleryCount: this.dataset.gallery.length,
      skillsCount: this.dataset.skills.length,
      experiencesCount: this.dataset.experiences.length,
      categoriesCount: this.dataset.categories.length,
    };
  }
}
