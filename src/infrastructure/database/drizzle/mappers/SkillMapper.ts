import type { Skill } from '@domain/entities/Skill';
import type { SkillRow } from '../DrizzleSchema';

export class SkillMapper {
  public static toDomain(row: SkillRow): Skill {
    return {
      id: row.id,
      name: row.name,
      desc: row.category,
      category: row.category,
      proficiency: row.proficiency,
      icon: row.iconName || 'fa-solid fa-code',
      order: row.order,
    };
  }
}
