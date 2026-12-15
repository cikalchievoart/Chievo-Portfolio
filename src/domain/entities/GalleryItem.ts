export interface GalleryItem {
  id: string;
  title: string;
  images: string[];
  description: string;
  category?: string;
  dimensions?: string;
  aspectRatio?: string;
  order?: number;
}
