import type { Profile } from '@domain/entities/Profile';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import type { ProfileRepository } from '@domain/ports/ProfileRepository';
import type { UpdateProfileDto } from '../../dto/ProfileDto';

export class ProfileUseCase {
  constructor(
    private readonly profileRepo: ProfileRepository,
    private readonly cacheRevalidator: CacheRevalidatorPort
  ) {}

  async get(): Promise<Profile> {
    return this.profileRepo.get();
  }

  async update(dto: UpdateProfileDto): Promise<Profile> {
    const headlineRoles = Array.isArray(dto.headlineRoles)
      ? dto.headlineRoles.map((r) => r.trim()).filter(Boolean)
      : typeof dto.headlineRoles === 'string'
      ? dto.headlineRoles
          .split(',')
          .map((r) => r.trim())
          .filter(Boolean)
      : undefined;

    const updated = await this.profileRepo.upsert({
      name: dto.name,
      avatarUrl: dto.avatarUrl,
      headlineRoles,
      bio: dto.bio,
      location: dto.location,
      status: dto.status,
      email: dto.email,
    });

    this.cacheRevalidator.revalidatePortfolio();
    return updated;
  }
}
