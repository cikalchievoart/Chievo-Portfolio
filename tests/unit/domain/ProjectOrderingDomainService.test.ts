import { describe, expect, it } from 'vitest';
import { ProjectOrderingDomainService } from '@domain/services/ProjectOrderingDomainService';
import type { Project } from '@domain/entities/Project';

describe('ProjectOrderingDomainService', () => {
  it('detects VR, simulator, and Unity projects as game/simulation projects', () => {
    expect(
      ProjectOrderingDomainService.isGameProject({
        title: 'Game VR Mahakarya',
        tags: ['Next.js'],
      })
    ).toBe(true);

    expect(
      ProjectOrderingDomainService.isGameProject({
        title: 'Safety Induction',
        tags: ['Unity 3D', 'Virtual Reality'],
      })
    ).toBe(true);

    expect(
      ProjectOrderingDomainService.isGameProject({
        title: 'Company Landing Page',
        tags: ['Next.js', 'Tailwind CSS'],
      })
    ).toBe(false);
  });

  it('places game/VR projects before standard web/IT projects while preserving relative order', () => {
    const input: Project[] = [
      { id: '1', title: 'Portal Web App', fullDescription: 'Web', tags: ['Next.js'], images: ['/a.png'], order: 1 },
      { id: '2', title: 'Crane Simulator', fullDescription: 'Sim', tags: ['Unity'], images: ['/b.png'], order: 3 },
      { id: '3', title: 'Game VR Mahakarya', fullDescription: 'VR', tags: ['VR'], images: ['/c.png'], order: 2 },
      { id: '4', title: 'ERP Dashboard', fullDescription: 'Web', tags: ['React'], images: ['/d.png'], order: 0 },
    ];

    const sorted = ProjectOrderingDomainService.sort(input);
    expect(sorted.map((p) => p.id)).toEqual(['3', '2', '4', '1']);
  });
});
