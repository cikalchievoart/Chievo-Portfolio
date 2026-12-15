import type { Experience } from '../entities/Experience';

export interface ExperienceRepository {
  findAll(): Promise<Experience[]>;
  create(experience: Experience): Promise<string>;
  update(id: string, patch: Partial<Experience>): Promise<void>;
  delete(id: string): Promise<void>;
  replaceAll(experiences: Experience[]): Promise<void>;
}
