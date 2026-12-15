import type { GalleryItem } from '../entities/GalleryItem';

export interface GalleryRepository {
  findAll(): Promise<GalleryItem[]>;
  create(item: GalleryItem): Promise<string>;
  update(id: string, patch: Partial<GalleryItem>): Promise<void>;
  delete(id: string): Promise<void>;
  replaceAll(items: GalleryItem[]): Promise<void>;
}
