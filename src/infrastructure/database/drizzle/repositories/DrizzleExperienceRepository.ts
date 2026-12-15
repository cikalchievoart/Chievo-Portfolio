import { asc, eq } from 'drizzle-orm';
import type { Experience } from '@domain/entities/Experience';
import type { ExperienceRepository } from '@domain/ports/ExperienceRepository';
import type { DrizzleAppDatabase } from '../DrizzleClient';
import * as schema from '../DrizzleSchema';
import { ExperienceMapper } from '../mappers/ExperienceMapper';
import { defaultExperiences } from '../../../seed/DefaultPortfolioSeed';

export class DrizzleExperienceRepository implements ExperienceRepository {
  constructor(private readonly db: DrizzleAppDatabase) {}

  async findAll(): Promise<Experience[]> {
    try {
      const rows = await this.db
        .select()
        .from(schema.experiences)
        .orderBy(asc(schema.experiences.order));

      if (rows && rows.length > 0) {
        return rows.map(ExperienceMapper.toDomain);
      }
    } catch (error) {
      console.error('DrizzleExperienceRepository.findAll fallback to defaults:', error);
    }
    return defaultExperiences;
  }

  async create(exp: Experience): Promise<string> {
    const id = exp.id || crypto.randomUUID();
    const type = exp.type || 'Full-time';
    const location = exp.location || 'Batam, ID';

    await this.db.insert(schema.experiences).values({
      id,
      role: exp.role,
      company: exp.company,
      period: exp.period,
      description: `${type} · ${location}`,
      employmentType: type,
      duration: exp.duration || '1 yr',
      location,
      skills: exp.skills || [],
      achievements: exp.details || [],
      order: exp.order ?? 0,
    });

    return id;
  }

  async update(id: string, patch: Partial<Experience>): Promise<void> {
    const type = patch.type || 'Full-time';
    const location = patch.location || 'Batam, ID';

    await this.db
      .update(schema.experiences)
      .set({
        role: patch.role || undefined,
        company: patch.company || undefined,
        period: patch.period || undefined,
        description: `${type} · ${location}`,
        employmentType: patch.type || undefined,
        duration: patch.duration || undefined,
        location: patch.location || undefined,
        skills: patch.skills || undefined,
        achievements: patch.details || undefined,
        order: typeof patch.order === 'number' ? patch.order : undefined,
      })
      .where(eq(schema.experiences.id, id));
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(schema.experiences).where(eq(schema.experiences.id, id));
  }

  async replaceAll(experiencesList: Experience[]): Promise<void> {
    await this.db.delete(schema.experiences);
    for (let i = 0; i < experiencesList.length; i++) {
      const exp = experiencesList[i];
      await this.db.insert(schema.experiences).values({
        role: exp.role,
        company: exp.company,
        period: exp.period,
        description: `${exp.type} · ${exp.location}`,
        employmentType: exp.type,
        duration: exp.duration,
        location: exp.location,
        skills: exp.skills,
        achievements: exp.details,
        order: i + 1,
      });
    }
  }
}
