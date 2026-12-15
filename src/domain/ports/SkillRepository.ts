import type { Skill } from '../entities/Skill';

export interface SkillRepository {
  findAll(): Promise<Skill[]>;
  create(skill: Skill): Promise<string>;
  updateById(id: string, patch: Partial<Skill>): Promise<void>;
  updateByName(name: string, patch: Partial<Skill>): Promise<void>;
  deleteById(id: string): Promise<void>;
  deleteByName(name: string): Promise<void>;
  replaceAll(skills: Skill[]): Promise<void>;
}
