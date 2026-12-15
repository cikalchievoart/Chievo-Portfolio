import type { Profile } from '@domain/entities/Profile';
import type { ProfileRow } from '../DrizzleSchema';
import { defaultProfile } from '../../../seed/DefaultPortfolioSeed';

export class ProfileMapper {
  public static toDomain(row: ProfileRow): Profile {
    const roles = Array.isArray(row.headlineRoles)
      ? row.headlineRoles
      : typeof row.headlineRoles === 'string'
      ? JSON.parse(row.headlineRoles)
      : defaultProfile.headlineRoles;

    return {
      name: row.name || defaultProfile.name,
      avatarUrl: row.avatarUrl || defaultProfile.avatarUrl,
      headlineRoles:
        Array.isArray(roles) && roles.length > 0 ? roles : defaultProfile.headlineRoles,
      bio: row.bio || defaultProfile.bio,
      location: row.location || defaultProfile.location,
      status: row.status || defaultProfile.status,
      email: row.email || undefined,
      stats: defaultProfile.stats,
    };
  }
}
