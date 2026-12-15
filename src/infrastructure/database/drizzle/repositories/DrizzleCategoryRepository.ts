import { asc, eq } from 'drizzle-orm';
import type { Category, CategorySection } from '@domain/entities/Category';
import type { CategoryRepository } from '@domain/ports/CategoryRepository';
import { SlugValueObject } from '@domain/value-objects/SlugValueObject';
import { defaultCategories } from '../../../seed/DefaultPortfolioSeed';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { CategoryMapper } from '../mappers/CategoryMapper';

export class DrizzleCategoryRepository implements CategoryRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  private async ensureSeeded(): Promise<void> {
    const existing = await this.db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .limit(1);

    if (existing.length === 0) {
      await this.replaceAll(defaultCategories);
    }
  }

  async findAll(): Promise<Category[]> {
    const rows = await this.db
      .select()
      .from(schema.categories)
      .orderBy(asc(schema.categories.section), asc(schema.categories.order), asc(schema.categories.name));

    if (rows.length === 0) {
      return defaultCategories;
    }

    return rows.map(CategoryMapper.toDomain);
  }

  async findBySection(section: CategorySection): Promise<Category[]> {
    const rows = await this.db
      .select()
      .from(schema.categories)
      .where(eq(schema.categories.section, section))
      .orderBy(asc(schema.categories.order), asc(schema.categories.name));

    if (rows.length === 0) {
      const anyRows = await this.db
        .select({ id: schema.categories.id })
        .from(schema.categories)
        .limit(1);
      if (anyRows.length === 0) {
        return defaultCategories.filter((c) => c.section === section);
      }
      return [];
    }

    return rows.map(CategoryMapper.toDomain);
  }

  async create(category: Category): Promise<string> {
    await this.ensureSeeded();
    const id = category.id || crypto.randomUUID();
    const slug = category.slug || SlugValueObject.create(category.name, 'category', id.slice(0, 6));

    await this.db.insert(schema.categories).values({
      id,
      name: category.name,
      slug,
      section: category.section,
      description: category.description ?? '',
      order: category.order ?? 0,
      createdAt: new Date().toISOString(),
    });

    return id;
  }

  async update(id: string, patch: Partial<Category>): Promise<void> {
    await this.ensureSeeded();
    const updateData: Partial<typeof schema.categories.$inferInsert> = {};

    if (patch.name !== undefined) {
      updateData.name = patch.name;
      updateData.slug = patch.slug || SlugValueObject.create(patch.name, 'category');
    } else if (patch.slug !== undefined) {
      updateData.slug = patch.slug;
    }

    if (patch.section !== undefined) updateData.section = patch.section;
    if (patch.description !== undefined) updateData.description = patch.description;
    if (patch.order !== undefined) updateData.order = patch.order;

    if (Object.keys(updateData).length === 0) return;

    await this.db
      .update(schema.categories)
      .set(updateData)
      .where(eq(schema.categories.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.ensureSeeded();
    await this.db.delete(schema.categories).where(eq(schema.categories.id, id));
  }

  async replaceAll(items: Category[]): Promise<void> {
    await this.db.delete(schema.categories);
    const now = new Date().toISOString();
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const id = item.id || crypto.randomUUID();
      await this.db.insert(schema.categories).values({
        id,
        name: item.name,
        slug: item.slug || SlugValueObject.create(item.name, `cat-${i + 1}`),
        section: item.section,
        description: item.description ?? '',
        order: item.order ?? i + 1,
        createdAt: now,
      });
    }
  }
}
