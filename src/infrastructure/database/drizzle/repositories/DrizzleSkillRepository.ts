import { asc, eq } from 'drizzle-orm';
import type { Skill } from '@domain/entities/Skill';
import type { SkillRepository } from '@domain/ports/SkillRepository';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { SkillMapper } from '../mappers/SkillMapper';
import { defaultSkills } from '../../../seed/DefaultPortfolioSeed';

export class DrizzleSkillRepository implements SkillRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  async findAll(): Promise<Skill[]> {
    try {
      const rows = await this.db
        .select()
        .from(schema.skills)
        .orderBy(asc(schema.skills.order));

      if (rows && rows.length > 0) {
        return rows.map(SkillMapper.toDomain);
      }
    } catch (error) {
      console.error('DrizzleSkillRepository.findAll fallback to defaults:', error);
    }
    return defaultSkills;
  }

  async create(skill: Skill): Promise<string> {
    const id = skill.id || crypto.randomUUID();

    await this.db.insert(schema.skills).values({
      id,
      name: skill.name,
      category: skill.category || skill.desc || 'General',
      proficiency: skill.proficiency ?? 80,
      iconName: skill.icon || 'fa-solid fa-code',
      order: skill.order ?? 0,
    });

    return id;
  }

  async updateById(id: string, patch: Partial<Skill>): Promise<void> {
    await this.db
      .update(schema.skills)
      .set({
        name: patch.name,
        category: patch.category || patch.desc || 'General',
        proficiency: patch.proficiency ?? 80,
        iconName: patch.icon || 'fa-solid fa-code',
      })
      .where(eq(schema.skills.id, id));
  }

  async updateByName(name: string, patch: Partial<Skill>): Promise<void> {
    await this.db
      .update(schema.skills)
      .set({
        category: patch.category || patch.desc || 'General',
        proficiency: patch.proficiency ?? 80,
        iconName: patch.icon || 'fa-solid fa-code',
      })
      .where(eq(schema.skills.name, name));
  }

  async deleteById(id: string): Promise<void> {
    await this.db.delete(schema.skills).where(eq(schema.skills.id, id));
  }

  async deleteByName(name: string): Promise<void> {
    await this.db.delete(schema.skills).where(eq(schema.skills.name, name));
  }

  async replaceAll(skillsList: Skill[]): Promise<void> {
    await this.db.delete(schema.skills);
    for (let i = 0; i < skillsList.length; i++) {
      const s = skillsList[i];
      await this.db.insert(schema.skills).values({
        name: s.name,
        category: s.category || s.desc || 'General',
        proficiency: s.proficiency ?? 85,
        iconName: s.icon,
        order: i + 1,
      });
    }
  }
}
