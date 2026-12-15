export interface CreateSkillDto {
  id?: string;
  name?: string;
  category?: string;
  desc?: string;
  proficiency?: number | string;
  icon?: string;
  iconName?: string;
  order?: number;
}

export interface UpdateSkillDto extends CreateSkillDto {
  id?: string;
}
