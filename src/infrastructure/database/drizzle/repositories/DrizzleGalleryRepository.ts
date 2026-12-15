import { asc, eq } from 'drizzle-orm';
import type { GalleryItem } from '@domain/entities/GalleryItem';
import type { GalleryRepository } from '@domain/ports/GalleryRepository';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { GalleryMapper } from '../mappers/GalleryMapper';
import { defaultGallery } from '../../../seed/DefaultPortfolioSeed';

export class DrizzleGalleryRepository implements GalleryRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  async findAll(): Promise<GalleryItem[]> {
    try {
      const rows = await this.db
        .select()
        .from(schema.gallery)
        .orderBy(asc(schema.gallery.order));

      if (rows && rows.length > 0) {
        return rows.map(GalleryMapper.toDomain);
      }
    } catch (error) {
      console.error('DrizzleGalleryRepository.findAll fallback to defaults:', error);
    }
    return defaultGallery;
  }

  async create(item: GalleryItem): Promise<string> {
    const id = item.id || crypto.randomUUID();
    const images = item.images.length > 0 ? item.images : ['/images/background1.jpg'];

    await this.db.insert(schema.gallery).values({
      id,
      title: item.title,
      description: item.description || item.title,
      category: item.category || 'Exhibition',
      dimensions: item.dimensions || '1920x1080',
      imageUrl: images[0],
      images,
      aspectRatio: item.aspectRatio || '16/9',
      order: item.order ?? 0,
    });

    return id;
  }

  async update(id: string, patch: Partial<GalleryItem>): Promise<void> {
    const images =
      Array.isArray(patch.images) && patch.images.length > 0 ? patch.images : undefined;

    await this.db
      .update(schema.gallery)
      .set({
        title: patch.title || undefined,
        description: patch.description || undefined,
        category: patch.category || undefined,
        dimensions: patch.dimensions || undefined,
        imageUrl: images ? images[0] : undefined,
        images,
        aspectRatio: patch.aspectRatio || undefined,
        order: typeof patch.order === 'number' ? patch.order : undefined,
      })
      .where(eq(schema.gallery.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(schema.gallery).where(eq(schema.gallery.id, id));
  }

  async replaceAll(items: GalleryItem[]): Promise<void> {
    await this.db.delete(schema.gallery);
    for (let i = 0; i < items.length; i++) {
      const g = items[i];
      const images = g.images.length > 0 ? g.images : ['/images/background1.jpg'];

      await this.db.insert(schema.gallery).values({
        id: g.id,
        title: g.title,
        description: g.description,
        category: g.category || 'Exhibition',
        dimensions: g.dimensions || '1920x1080',
        imageUrl: images[0],
        images,
        aspectRatio: g.aspectRatio || '16/9',
        order: i + 1,
      });
    }
  }
}
