import { eq } from 'drizzle-orm';
import type { Profile } from '@domain/entities/Profile';
import type { ProfileRepository } from '@domain/ports/ProfileRepository';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { ProfileMapper } from '../mappers/ProfileMapper';
import { defaultProfile } from '../../../seed/DefaultPortfolioSeed';

const DEFAULT_PROFILE_ID = 'default';

export class DrizzleProfileRepository implements ProfileRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  async get(): Promise<Profile> {
    try {
      const rows = await this.db
        .select()
        .from(schema.profiles)
        .where(eq(schema.profiles.id, DEFAULT_PROFILE_ID))
        .limit(1);

      if (rows && rows.length > 0) {
        return ProfileMapper.toDomain(rows[0]);
      }
    } catch (error) {
      console.error('DrizzleProfileRepository.get fallback to defaults:', error);
    }
    return defaultProfile;
  }

  async upsert(patch: Partial<Profile>): Promise<Profile> {
    const existing = await this.get();
    const merged: Profile = {
      name: patch.name ?? existing.name,
      avatarUrl: patch.avatarUrl ?? existing.avatarUrl,
      headlineRoles:
        patch.headlineRoles && patch.headlineRoles.length > 0
          ? patch.headlineRoles
          : existing.headlineRoles,
      bio: patch.bio ?? existing.bio,
      location: patch.location ?? existing.location,
      status: patch.status ?? existing.status,
      email: patch.email ?? existing.email,
      stats: existing.stats ?? defaultProfile.stats,
    };

    const existingRows = await this.db
      .select()
      .from(schema.profiles)
      .where(eq(schema.profiles.id, DEFAULT_PROFILE_ID))
      .limit(1);

    const now = new Date().toISOString();

    if (existingRows.length === 0) {
      await this.db.insert(schema.profiles).values({
        id: DEFAULT_PROFILE_ID,
        name: merged.name,
        avatarUrl: merged.avatarUrl,
        headlineRoles: merged.headlineRoles,
        bio: merged.bio,
        location: merged.location,
        status: merged.status,
        email: merged.email || null,
        updatedAt: now,
      });
    } else {
      await this.db
        .update(schema.profiles)
        .set({
          name: merged.name,
          avatarUrl: merged.avatarUrl,
          headlineRoles: merged.headlineRoles,
          bio: merged.bio,
          location: merged.location,
          status: merged.status,
          email: merged.email || null,
          updatedAt: now,
        })
        .where(eq(schema.profiles.id, DEFAULT_PROFILE_ID));
    }

    return merged;
  }
}
