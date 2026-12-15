import type { ProjectModalType } from '@domain/entities/Project';

export interface CreateProjectDto {
  id?: string;
  title?: string;
  category?: string;
  fullDescription?: string;
  description?: string;
  tags?: string[] | string;
  imageUrl?: string;
  images?: string[];
  linkUrl?: string;
  embedUrl?: string;
  modalType?: ProjectModalType;
  customText?: string;
  featured?: boolean;
  order?: number;
}

export interface UpdateProjectDto extends CreateProjectDto {
  id?: string;
}
