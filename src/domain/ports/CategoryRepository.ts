import type { Category, CategorySection } from '../entities/Category';

export interface CategoryRepository {
  findAll(): Promise<Category[]>;
  findBySection(section: CategorySection): Promise<Category[]>;
  create(category: Category): Promise<string>;
  update(id: string, patch: Partial<Category>): Promise<void>;
  delete(id: string): Promise<void>;
  replaceAll(categories: Category[]): Promise<void>;
}
