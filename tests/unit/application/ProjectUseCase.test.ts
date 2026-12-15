import { describe, expect, it, vi } from 'vitest';
import { ProjectUseCase } from '@application/use-cases/portfolio/ProjectUseCase';
import { ValidationError } from '@domain/errors/ValidationError';
import type { ProjectRepository } from '@domain/ports/ProjectRepository';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';

function createMocks() {
  const repo: ProjectRepository = {
    findAll: vi.fn(async () => []),
    create: vi.fn(async (p) => p.id),
    update: vi.fn(async () => {}),
    delete: vi.fn(async () => {}),
    replaceAll: vi.fn(async () => {}),
  };
  const cache: CacheRevalidatorPort = {
    revalidatePortfolio: vi.fn(),
    revalidateTag: vi.fn(),
  };
  return { repo, cache };
}

describe('ProjectUseCase', () => {
  it('creates a project with normalized tags/images and invalidates cache', async () => {
    const { repo, cache } = createMocks();
    const useCase = new ProjectUseCase(repo, cache);

    const res = await useCase.create({
      title: 'Simulasi VR',
      fullDescription: 'Deskripsi VR',
      tags: 'Unity, C#, VR',
      images: ['/images/vr.png'],
    });

    expect(res.id).toBeTruthy();
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Simulasi VR',
        tags: ['Unity', 'C#', 'VR'],
        images: ['/images/vr.png'],
      })
    );
    expect(cache.revalidatePortfolio).toHaveBeenCalledTimes(1);
  });

  it('throws ValidationError when updating or deleting without id', async () => {
    const { repo, cache } = createMocks();
    const useCase = new ProjectUseCase(repo, cache);

    await expect(useCase.update({ title: 'No ID' })).rejects.toBeInstanceOf(ValidationError);
    await expect(useCase.delete(null)).rejects.toBeInstanceOf(ValidationError);
  });
});
