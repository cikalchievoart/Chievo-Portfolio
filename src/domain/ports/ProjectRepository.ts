import type { Project } from '../entities/Project';

export interface ProjectRepository {
  findAll(): Promise<Project[]>;
  create(project: Project): Promise<string>;
  update(id: string, patch: Partial<Project>): Promise<void>;
  delete(id: string): Promise<void>;
  replaceAll(projects: Project[]): Promise<void>;
}
