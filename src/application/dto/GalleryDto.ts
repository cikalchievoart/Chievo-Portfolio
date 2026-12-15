export interface CreateGalleryDto {
  id?: string;
  title?: string;
  description?: string;
  category?: string;
  imageUrl?: string;
  image?: string;
  images?: string[];
  dimensions?: string;
  aspectRatio?: string;
  order?: number;
}

export interface UpdateGalleryDto extends CreateGalleryDto {
  id?: string;
}
