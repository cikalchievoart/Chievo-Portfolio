import type { GalleryItem } from '@domain/entities/GalleryItem';
import { MediaListValueObject } from '@domain/value-objects/MediaListValueObject';
import type { GalleryRow } from '../DrizzleSchema';
import { defaultGallery } from '../../../seed/DefaultPortfolioSeed';

export class GalleryMapper {
  public static toDomain(row: GalleryRow): GalleryItem {
    const staticMatch = defaultGallery.find(
      (g) => g.id === row.id || g.title.toLowerCase() === row.title.toLowerCase()
    );
    const resolvedImages = MediaListValueObject.parseImages(
      row.images,
      row.imageUrl,
      staticMatch?.images,
      '/images/background1.jpg'
    );

    return {
      id: row.id,
      title: row.title,
      images: resolvedImages,
      description: row.description || staticMatch?.description || row.title,
      category: row.category || staticMatch?.category || 'Exhibition',
      dimensions: row.dimensions || '1920x1080',
      aspectRatio: row.aspectRatio || '16/9',
      order: row.order,
    };
  }
}
