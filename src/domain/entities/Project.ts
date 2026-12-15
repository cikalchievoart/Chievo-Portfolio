export type ProjectModalType = 'youtube' | 'gdrive' | 'customText';

export interface Project {
  id: string;
  title: string;
  slug?: string;
  category?: string;
  images: string[];
  fullDescription: string;
  tags: string[];
  modalType?: ProjectModalType;
  embedUrl?: string;
  linkUrl?: string;
  customText?: string;
  featured?: boolean;
  order?: number;
}
