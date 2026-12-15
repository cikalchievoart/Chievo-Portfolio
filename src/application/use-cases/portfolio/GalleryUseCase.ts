import type { GalleryItem } from '@domain/entities/GalleryItem';
import { ValidationError } from '@domain/errors/ValidationError';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import type { GalleryRepository } from '@domain/ports/GalleryRepository';
import { MediaListValueObject } from '@domain/value-objects/MediaListValueObject';
import type { CreateGalleryDto, UpdateGalleryDto } from '../../dto/GalleryDto';

export class GalleryUseCase {
  constructor(
    private readonly galleryRepo: GalleryRepository,
    private readonly cacheRevalidator: CacheRevalidatorPort
  ) {}

  async getAll(): Promise<GalleryItem[]> {
    return this.galleryRepo.findAll();
  }

  async create(dto: CreateGalleryDto): Promise<{ id: string }> {
    const title = (dto.title || 'Untitled Exhibition').trim();
    const images = MediaListValueObject.parseImages(
      dto.images,
      dto.imageUrl || dto.image,
      [],
      '/images/background1.jpg'
    );

    const id = await this.galleryRepo.create({
      id: dto.id || crypto.randomUUID(),
      title,
      description: dto.description || title,
      category: dto.category || 'Exhibition',
      images,
      dimensions: dto.dimensions || '1920x1080',
      aspectRatio: dto.aspectRatio || '16/9',
      order: dto.order ?? 0,
    });

    this.cacheRevalidator.revalidatePortfolio();
    return { id };
  }

  async update(dto: UpdateGalleryDto): Promise<void> {
    if (!dto.id) {
      throw new ValidationError('Gallery item ID is required');
    }

    const images =
      Array.isArray(dto.images) && dto.images.length > 0
        ? dto.images
        : dto.imageUrl || dto.image
        ? [String(dto.imageUrl || dto.image)]
        : undefined;

    await this.galleryRepo.update(dto.id, {
      title: dto.title,
      description: dto.description,
      category: dto.category,
      images,
      dimensions: dto.dimensions,
      aspectRatio: dto.aspectRatio,
      order: typeof dto.order === 'number' ? dto.order : undefined,
    });

    this.cacheRevalidator.revalidatePortfolio();
  }

  async delete(id: string | null): Promise<void> {
    if (!id) {
      throw new ValidationError('Gallery item ID is required');
    }
    await this.galleryRepo.delete(id);
    this.cacheRevalidator.revalidatePortfolio();
  }
}
