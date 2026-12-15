import { asc, eq } from 'drizzle-orm';
import type { GalleryItem } from '@domain/entities/GalleryItem';
import type { GalleryRepository } from '@domain/ports/GalleryRepository';
import { defaultGallery } from '../../../seed/DefaultPortfolioSeed';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { GalleryMapper } from '../mappers/GalleryMapper';

export class DrizzleGalleryRepository implements GalleryRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  private async ensureSeeded(): Promise<void> {
    const existing = await this.db
      .select({ id: schema.gallery.id })
      .from(schema.gallery)
      .limit(1);

    if (existing.length === 0) {
      await this.replaceAll(defaultGallery);
    }
  }

  async findAll(): Promise<GalleryItem[]> {
    const rows = await this.db
      .select()
      .from(schema.gallery)
      .orderBy(asc(schema.gallery.order), asc(schema.gallery.createdAt));

    if (rows.length === 0) {
      return defaultGallery;
    }

    return rows.map(GalleryMapper.toDomain);
  }

  async create(item: GalleryItem): Promise<string> {
    await this.ensureSeeded();
    const id = item.id || crypto.randomUUID();
    const images = item.images.length > 0 ? item.images : ['/images/background1.jpg'];

    await this.db.insert(schema.gallery).values({
      id,
      title: item.title,
      description: item.description,
      category: item.category || 'Exhibition',
      dimensions: item.dimensions || '1920x1080',
      imageUrl: images[0],
      images,
      aspectRatio: item.aspectRatio || '16/9',
      order: item.order ?? 0,
      createdAt: new Date().toISOString(),
    });

    return id;
  }

  async update(id: string, patch: Partial<GalleryItem>): Promise<void> {
    await this.ensureSeeded();
    const updateData: Partial<typeof schema.gallery.$inferInsert> = {};
    if (patch.title !== undefined) updateData.title = patch.title;
    if (patch.description !== undefined) updateData.description = patch.description;
    if (patch.category !== undefined) updateData.category = patch.category;
    if (patch.dimensions !== undefined) updateData.dimensions = patch.dimensions;
    if (patch.aspectRatio !== undefined) updateData.aspectRatio = patch.aspectRatio;
    if (patch.order !== undefined) updateData.order = patch.order;
    if (patch.images !== undefined) {
      updateData.images = patch.images;
      updateData.imageUrl = patch.images[0] || '/images/background1.jpg';
    }

    if (Object.keys(updateData).length === 0) return;

    await this.db
      .update(schema.gallery)
      .set(updateData)
      .where(eq(schema.gallery.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.ensureSeeded();
    await this.db.delete(schema.gallery).where(eq(schema.gallery.id, id));
  }

  async replaceAll(items: GalleryItem[]): Promise<void> {
    await this.db.delete(schema.gallery);
    const now = new Date().toISOString();
    for (let i = 0; i < items.length; i++) {
      const g = items[i];
      const images = g.images.length > 0 ? g.images : ['/images/background1.jpg'];
      await this.db.insert(schema.gallery).values({
        id: g.id || `gal-${i + 1}`,
        title: g.title,
        description: g.description,
        category: g.category || 'Exhibition',
        dimensions: g.dimensions || '1920x1080',
        imageUrl: images[0],
        images,
        aspectRatio: g.aspectRatio || '16/9',
        order: g.order ?? i + 1,
        createdAt: now,
      });
    }
  }
}
