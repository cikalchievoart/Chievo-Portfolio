import { asc, eq } from 'drizzle-orm';
import type { Skill } from '@domain/entities/Skill';
import type { SkillRepository } from '@domain/ports/SkillRepository';
import { defaultSkills } from '../../../seed/DefaultPortfolioSeed';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { SkillMapper } from '../mappers/SkillMapper';

export class DrizzleSkillRepository implements SkillRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  private async ensureSeeded(): Promise<void> {
    const existing = await this.db
      .select({ id: schema.skills.id })
      .from(schema.skills)
      .limit(1);

    if (existing.length === 0) {
      await this.replaceAll(defaultSkills);
    }
  }

  async findAll(): Promise<Skill[]> {
    const rows = await this.db
      .select()
      .from(schema.skills)
      .orderBy(asc(schema.skills.order), asc(schema.skills.name));

    if (rows.length === 0) {
      return defaultSkills;
    }

    return rows.map(SkillMapper.toDomain);
  }

  async create(skill: Skill): Promise<string> {
    await this.ensureSeeded();
    const id = skill.id || crypto.randomUUID();
    await this.db.insert(schema.skills).values({
      id,
      name: skill.name,
      category: skill.category || 'IT & Systems',
      description: skill.desc || skill.category || 'General',
      proficiency: skill.proficiency ?? 80,
      iconName: skill.icon || 'fa-solid fa-code',
      order: skill.order ?? 0,
    });
    return id;
  }

  private buildPatch(patch: Partial<Skill>): Partial<typeof schema.skills.$inferInsert> {
    const updateData: Partial<typeof schema.skills.$inferInsert> = {};
    if (patch.name !== undefined) updateData.name = patch.name;
    if (patch.category !== undefined) updateData.category = patch.category;
    if (patch.desc !== undefined) updateData.description = patch.desc;
    if (patch.proficiency !== undefined) updateData.proficiency = patch.proficiency;
    if (patch.icon !== undefined) updateData.iconName = patch.icon;
    if (patch.order !== undefined) updateData.order = patch.order;
    return updateData;
  }

  async updateById(id: string, patch: Partial<Skill>): Promise<void> {
    await this.ensureSeeded();
    const updateData = this.buildPatch(patch);
    if (Object.keys(updateData).length === 0) return;

    await this.db.update(schema.skills).set(updateData).where(eq(schema.skills.id, id));
  }

  async updateByName(name: string, patch: Partial<Skill>): Promise<void> {
    await this.ensureSeeded();
    const updateData = this.buildPatch(patch);
    if (Object.keys(updateData).length === 0) return;

    await this.db.update(schema.skills).set(updateData).where(eq(schema.skills.name, name));
  }

  async deleteById(id: string): Promise<void> {
    await this.ensureSeeded();
    await this.db.delete(schema.skills).where(eq(schema.skills.id, id));
  }

  async deleteByName(name: string): Promise<void> {
    await this.ensureSeeded();
    await this.db.delete(schema.skills).where(eq(schema.skills.name, name));
  }

  async replaceAll(items: Skill[]): Promise<void> {
    await this.db.delete(schema.skills);
    for (let i = 0; i < items.length; i++) {
      const s = items[i];
      await this.db.insert(schema.skills).values({
        id: s.id || `skill-${i + 1}`,
        name: s.name,
        category: s.category || 'IT & Systems',
        description: s.desc || s.category || 'General',
        proficiency: s.proficiency ?? 85,
        iconName: s.icon || 'fa-solid fa-code',
        order: s.order ?? i + 1,
      });
    }
  }
}
