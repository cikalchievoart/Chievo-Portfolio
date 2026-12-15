import type { Project } from '../entities/Project';

export class ProjectOrderingDomainService {
  public static isGameProject(project: Pick<Project, 'title' | 'tags'>): boolean {
    const title = (project.title || '').toLowerCase();
    const tags = (Array.isArray(project.tags) ? project.tags : []).map((t) =>
      t.toLowerCase()
    );

    return (
      title.startsWith('game') ||
      title.includes('vr') ||
      title.includes('simulator') ||
      tags.some(
        (t) =>
          t.includes('game') ||
          t.includes('virtual reality') ||
          t.includes('unity') ||
          t.includes('simulation')
      )
    );
  }

  public static sort(projects: Project[]): Project[] {
    return [...projects].sort((a, b) => {
      const aGame = ProjectOrderingDomainService.isGameProject(a);
      const bGame = ProjectOrderingDomainService.isGameProject(b);
      if (aGame && !bGame) return -1;
      if (!aGame && bGame) return 1;
      return (a.order ?? 0) - (b.order ?? 0);
    });
  }
}
