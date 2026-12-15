import type { Category } from '@domain/entities/Category';
import type { Experience } from '@domain/entities/Experience';
import type { GalleryItem } from '@domain/entities/GalleryItem';
import type { Profile } from '@domain/entities/Profile';
import type { Project } from '@domain/entities/Project';
import type { Skill } from '@domain/entities/Skill';
import type { CategoryRepository } from '@domain/ports/CategoryRepository';
import type { ExperienceRepository } from '@domain/ports/ExperienceRepository';
import type { GalleryRepository } from '@domain/ports/GalleryRepository';
import type { ProfileRepository } from '@domain/ports/ProfileRepository';
import type { ProjectRepository } from '@domain/ports/ProjectRepository';
import type { SkillRepository } from '@domain/ports/SkillRepository';

export interface PortfolioOverviewResult {
  projects: Project[];
  gallery: GalleryItem[];
  skills: Skill[];
  experiences: Experience[];
  categories: Category[];
  profile: Profile;
}

export class PortfolioOverviewUseCase {
  constructor(
    private readonly projectRepo: ProjectRepository,
    private readonly galleryRepo: GalleryRepository,
    private readonly skillRepo: SkillRepository,
    private readonly experienceRepo: ExperienceRepository,
    private readonly profileRepo: ProfileRepository,
    private readonly categoryRepo?: CategoryRepository
  ) {}

  async execute(): Promise<PortfolioOverviewResult> {
    const [projects, gallery, skills, experiences, profile, categories] = await Promise.all([
      this.projectRepo.findAll(),
      this.galleryRepo.findAll(),
      this.skillRepo.findAll(),
      this.experienceRepo.findAll(),
      this.profileRepo.get(),
      this.categoryRepo ? this.categoryRepo.findAll() : Promise.resolve([]),
    ]);

    return { projects, gallery, skills, experiences, categories, profile };
  }
}
