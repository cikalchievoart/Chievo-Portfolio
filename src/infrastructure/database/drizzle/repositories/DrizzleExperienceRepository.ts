import { asc, eq } from 'drizzle-orm';
import type { Experience } from '@domain/entities/Experience';
import type { ExperienceRepository } from '@domain/ports/ExperienceRepository';
import { defaultExperiences } from '../../../seed/DefaultPortfolioSeed';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { ExperienceMapper } from '../mappers/ExperienceMapper';

export class DrizzleExperienceRepository implements ExperienceRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  private async ensureSeeded(): Promise<void> {
    const existing = await this.db
      .select({ id: schema.experiences.id })
      .from(schema.experiences)
      .limit(1);

    if (existing.length === 0) {
      await this.replaceAll(defaultExperiences);
    }
  }

  async findAll(): Promise<Experience[]> {
    const rows = await this.db
      .select()
      .from(schema.experiences)
      .orderBy(asc(schema.experiences.order));

    if (rows.length === 0) {
      return defaultExperiences;
    }

    return rows.map(ExperienceMapper.toDomain);
  }

  async create(experience: Experience): Promise<string> {
    await this.ensureSeeded();
    const id = experience.id || crypto.randomUUID();
    await this.db.insert(schema.experiences).values({
      id,
      role: experience.role,
      company: experience.company,
      period: experience.period,
      description: experience.details.join('\n'),
      employmentType: experience.type,
      duration: experience.duration,
      location: experience.location,
      skills: experience.skills,
      achievements: experience.details,
      order: experience.order ?? 0,
    });
    return id;
  }

  async update(id: string, patch: Partial<Experience>): Promise<void> {
    await this.ensureSeeded();
    const updateData: Partial<typeof schema.experiences.$inferInsert> = {};
    if (patch.role !== undefined) updateData.role = patch.role;
    if (patch.company !== undefined) updateData.company = patch.company;
    if (patch.type !== undefined) updateData.employmentType = patch.type;
    if (patch.period !== undefined) updateData.period = patch.period;
    if (patch.duration !== undefined) updateData.duration = patch.duration;
    if (patch.location !== undefined) updateData.location = patch.location;
    if (patch.details !== undefined) {
      updateData.achievements = patch.details;
      updateData.description = patch.details.join('\n');
    }
    if (patch.skills !== undefined) updateData.skills = patch.skills;
    if (patch.order !== undefined) updateData.order = patch.order;

    if (Object.keys(updateData).length === 0) return;

    await this.db
      .update(schema.experiences)
      .set(updateData)
      .where(eq(schema.experiences.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.ensureSeeded();
    await this.db.delete(schema.experiences).where(eq(schema.experiences.id, id));
  }

  async replaceAll(items: Experience[]): Promise<void> {
    await this.db.delete(schema.experiences);
    for (let i = 0; i < items.length; i++) {
      const exp = items[i];
      await this.db.insert(schema.experiences).values({
        id: exp.id || `exp-${i + 1}`,
        role: exp.role,
        company: exp.company,
        period: exp.period,
        description: exp.details.join('\n'),
        employmentType: exp.type,
        duration: exp.duration,
        location: exp.location,
        skills: exp.skills,
        achievements: exp.details,
        order: exp.order ?? i + 1,
      });
    }
  }
}
