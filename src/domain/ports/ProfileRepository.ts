import type { Profile } from '../entities/Profile';

export interface ProfileRepository {
  get(): Promise<Profile>;
  upsert(profile: Partial<Profile>): Promise<Profile>;
}
