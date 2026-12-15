import { CategoryUseCase } from '@application/use-cases/portfolio/CategoryUseCase';
import { ExperienceUseCase } from '@application/use-cases/portfolio/ExperienceUseCase';
import { GalleryUseCase } from '@application/use-cases/portfolio/GalleryUseCase';
import { PortfolioOverviewUseCase } from '@application/use-cases/portfolio/PortfolioOverviewUseCase';
import { ProfileUseCase } from '@application/use-cases/portfolio/ProfileUseCase';
import { ProjectUseCase } from '@application/use-cases/portfolio/ProjectUseCase';
import { SkillUseCase } from '@application/use-cases/portfolio/SkillUseCase';
import { NextCacheRevalidator } from '@infrastructure/cache/NextCacheRevalidator';
import { getDrizzleClient } from '@infrastructure/database/drizzle/DrizzleClient';
import { DrizzleCategoryRepository } from '@infrastructure/database/drizzle/repositories/DrizzleCategoryRepository';
import { DrizzleExperienceRepository } from '@infrastructure/database/drizzle/repositories/DrizzleExperienceRepository';
import { DrizzleGalleryRepository } from '@infrastructure/database/drizzle/repositories/DrizzleGalleryRepository';
import { DrizzleProfileRepository } from '@infrastructure/database/drizzle/repositories/DrizzleProfileRepository';
import { DrizzleProjectRepository } from '@infrastructure/database/drizzle/repositories/DrizzleProjectRepository';
import { DrizzleSkillRepository } from '@infrastructure/database/drizzle/repositories/DrizzleSkillRepository';
import { CategoryController } from '@presentation/http/controllers/CategoryController';
import { ExperienceController } from '@presentation/http/controllers/ExperienceController';
import { GalleryController } from '@presentation/http/controllers/GalleryController';
import { ProfileController } from '@presentation/http/controllers/ProfileController';
import { ProjectController } from '@presentation/http/controllers/ProjectController';
import { SkillController } from '@presentation/http/controllers/SkillController';

export function createPortfolioContainer(d1Binding?: unknown) {
  const db = getDrizzleClient(d1Binding);
  const cacheRevalidator = new NextCacheRevalidator();

  const categoryRepo = new DrizzleCategoryRepository(db);
  const projectRepo = new DrizzleProjectRepository(db);
  const galleryRepo = new DrizzleGalleryRepository(db);
  const skillRepo = new DrizzleSkillRepository(db);
  const experienceRepo = new DrizzleExperienceRepository(db);
  const profileRepo = new DrizzleProfileRepository(db);

  const categoryUseCase = new CategoryUseCase(categoryRepo, cacheRevalidator);
  const projectUseCase = new ProjectUseCase(projectRepo, cacheRevalidator);
  const galleryUseCase = new GalleryUseCase(galleryRepo, cacheRevalidator);
  const skillUseCase = new SkillUseCase(skillRepo, cacheRevalidator);
  const experienceUseCase = new ExperienceUseCase(experienceRepo, cacheRevalidator);
  const profileUseCase = new ProfileUseCase(profileRepo, cacheRevalidator);
  const overviewUseCase = new PortfolioOverviewUseCase(
    projectRepo,
    galleryRepo,
    skillRepo,
    experienceRepo,
    profileRepo,
    categoryRepo
  );

  return {
    overviewUseCase,
    categoryUseCase,
    projectUseCase,
    galleryUseCase,
    skillUseCase,
    experienceUseCase,
    profileUseCase,
    categoryController: new CategoryController(categoryUseCase),
    projectController: new ProjectController(projectUseCase),
    galleryController: new GalleryController(galleryUseCase),
    skillController: new SkillController(skillUseCase),
    experienceController: new ExperienceController(experienceUseCase),
    profileController: new ProfileController(profileUseCase),
  };
}
