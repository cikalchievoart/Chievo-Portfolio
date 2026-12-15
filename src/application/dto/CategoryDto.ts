import type { CategorySection } from '@domain/entities/Category';

export interface CreateCategoryDto {
  id?: string;
  name?: string;
  slug?: string;
  section?: CategorySection;
  description?: string;
  order?: number;
}

export interface UpdateCategoryDto extends CreateCategoryDto {
  id?: string;
}
