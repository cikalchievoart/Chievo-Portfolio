import { CacheRevalidateUseCase } from '@application/use-cases/system/CacheRevalidateUseCase';
import { SystemSeedUseCase } from '@application/use-cases/system/SystemSeedUseCase';
import { NextCacheRevalidator } from '@infrastructure/cache/NextCacheRevalidator';
import { getDrizzleClient } from '@infrastructure/database/drizzle/DrizzleClient';
import { DrizzleCategoryRepository } from '@infrastructure/database/drizzle/repositories/DrizzleCategoryRepository';
import { DrizzleExperienceRepository } from '@infrastructure/database/drizzle/repositories/DrizzleExperienceRepository';
import { DrizzleGalleryRepository } from '@infrastructure/database/drizzle/repositories/DrizzleGalleryRepository';
import { DrizzleProfileRepository } from '@infrastructure/database/drizzle/repositories/DrizzleProfileRepository';
import { DrizzleProjectRepository } from '@infrastructure/database/drizzle/repositories/DrizzleProjectRepository';
import { DrizzleSkillRepository } from '@infrastructure/database/drizzle/repositories/DrizzleSkillRepository';
import { getApiDocs } from '@infrastructure/openapi/SwaggerSpecBuilder';
import { JoseTokenService } from '@infrastructure/security/JoseTokenService';
import {
  defaultCategories,
  defaultExperiences,
  defaultGallery,
  defaultProfile,
  defaultProjects,
  defaultSkills,
} from '@infrastructure/seed/DefaultPortfolioSeed';
import { ApiDocController } from '@presentation/http/controllers/ApiDocController';
import { SystemController } from '@presentation/http/controllers/SystemController';

export function createApiDocController() {
  return new ApiDocController(() => getApiDocs() as Promise<Record<string, unknown>>);
}

export function createSystemContainer(d1Binding?: unknown) {
  const db = getDrizzleClient(d1Binding);
  const cacheRevalidator = new NextCacheRevalidator();
  const tokenService = new JoseTokenService();

  const seedUseCase = new SystemSeedUseCase(
    new DrizzleProjectRepository(db),
    new DrizzleGalleryRepository(db),
    new DrizzleSkillRepository(db),
    new DrizzleExperienceRepository(db),
    new DrizzleProfileRepository(db),
    cacheRevalidator,
    tokenService,
    {
      categories: defaultCategories,
      projects: defaultProjects,
      gallery: defaultGallery,
      skills: defaultSkills,
      experiences: defaultExperiences,
      profile: defaultProfile,
    },
    new DrizzleCategoryRepository(db)
  );

  const revalidateUseCase = new CacheRevalidateUseCase(cacheRevalidator);

  return {
    seedUseCase,
    revalidateUseCase,
    systemController: new SystemController(seedUseCase, revalidateUseCase),
    apiDocController: createApiDocController(),
  };
}
