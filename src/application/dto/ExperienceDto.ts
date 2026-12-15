export interface CreateExperienceDto {
  id?: string;
  role?: string;
  company?: string;
  period?: string;
  type?: string;
  duration?: string;
  location?: string;
  description?: string;
  details?: string[] | string;
  achievements?: string[] | string;
  skills?: string[];
  order?: number;
}

export interface UpdateExperienceDto extends CreateExperienceDto {
  id?: string;
}
