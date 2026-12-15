import { describe, expect, it, vi } from 'vitest';
import { ProjectController } from '@presentation/http/controllers/ProjectController';
import { ProjectUseCase } from '@application/use-cases/portfolio/ProjectUseCase';
import type { ProjectRepository } from '@domain/ports/ProjectRepository';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';

function createController() {
  const repo: ProjectRepository = {
    findAll: vi.fn(async () => [
      {
        id: 'p-1',
        title: 'Game VR Mahakarya',
        fullDescription: 'VR Game',
        tags: ['Unity', 'VR'],
        images: ['/images/mahakarya1.png'],
      },
    ]),
    create: vi.fn(async () => 'p-new'),
    update: vi.fn(async () => {}),
    delete: vi.fn(async () => {}),
    replaceAll: vi.fn(async () => {}),
  };
  const cache: CacheRevalidatorPort = {
    revalidatePortfolio: vi.fn(),
    revalidateTag: vi.fn(),
  };

  return new ProjectController(new ProjectUseCase(repo, cache));
}

describe('ProjectController', () => {
  it('GET returns 200 with { success: true, data }', async () => {
    const controller = createController();
    const res = await controller.list();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data).toHaveLength(1);
    expect(json.data[0].id).toBe('p-1');
  });

  it('PUT without id returns 400 validation error', async () => {
    const controller = createController();
    const req = new Request('http://localhost/api/projects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Missing ID' }),
    });

    const res = await controller.update(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain('Project ID');
  });
});
