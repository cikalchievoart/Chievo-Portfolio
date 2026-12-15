import type { Skill } from '@domain/entities/Skill';
import { defaultSkills } from '../../../seed/DefaultPortfolioSeed';
import type { SkillRow } from '../DrizzleSchema';

export class SkillMapper {
  static toDomain(row: SkillRow): Skill {
    const staticMatch = defaultSkills.find((s) => s.id === row.id || s.name === row.name);
    return {
      id: row.id,
      name: row.name,
      desc: row.description ?? staticMatch?.desc ?? row.category,
      category: row.category,
      icon: row.iconName || 'fa-solid fa-code',
      proficiency: row.proficiency,
      order: row.order,
    };
  }
}
