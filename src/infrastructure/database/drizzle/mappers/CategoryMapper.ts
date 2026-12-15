import type { Category, CategorySection } from '@domain/entities/Category';
import type { CategoryRow } from '../DrizzleSchema';

export class CategoryMapper {
  static toDomain(row: CategoryRow): Category {
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      section: (row.section as CategorySection) || 'projects',
      description: row.description ?? '',
      order: row.order ?? 0,
    };
  }
}
