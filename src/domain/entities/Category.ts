export type CategorySection = 'projects' | 'skills' | 'gallery' | 'experience';

export interface Category {
  id: string;
  name: string;
  slug: string;
  section: CategorySection;
  description?: string;
  order?: number;
}
