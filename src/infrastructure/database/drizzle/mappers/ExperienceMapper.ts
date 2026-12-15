import type { Experience } from '@domain/entities/Experience';
import type { ExperienceRow } from '../DrizzleSchema';

function parseStringArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((v) => String(v));
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map((v) => String(v)) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export class ExperienceMapper {
  public static toDomain(row: ExperienceRow): Experience {
    const legacyParts = (row.description || '').split('·').map((s) => s.trim());
    const type = row.employmentType || legacyParts[0] || 'Full-time';
    const location = row.location || legacyParts[1] || 'Batam, ID';
    const skills = parseStringArray(row.skills);

    return {
      id: row.id,
      company: row.company,
      role: row.role,
      type,
      period: row.period,
      duration: row.duration || '1 yr',
      location,
      details: parseStringArray(row.achievements),
      skills: skills.length > 0 ? skills : ['Unity 3D', 'C#'],
      order: row.order,
    };
  }
}
