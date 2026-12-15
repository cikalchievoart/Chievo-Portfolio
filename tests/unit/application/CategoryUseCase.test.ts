import { describe, it, expect, vi } from 'vitest';
import type { Category } from '@domain/entities/Category';
import type { CategoryRepository } from '@domain/ports/CategoryRepository';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import { ValidationError } from '@domain/errors/ValidationError';
import { CategoryUseCase } from '@application/use-cases/portfolio/CategoryUseCase';

function createMockRepo(initial: Category[] = []): CategoryRepository {
  let items = [...initial];
  return {
    findAll: vi.fn(async () => items),
    findBySection: vi.fn(async (section) => items.filter((c) => c.section === section)),
    create: vi.fn(async (category) => {
      items.push(category);
      return category.id;
    }),
    update: vi.fn(async (id, patch) => {
      items = items.map((c) => (c.id === id ? { ...c, ...patch } : c));
    }),
    delete: vi.fn(async (id) => {
      items = items.filter((c) => c.id !== id);
    }),
    replaceAll: vi.fn(async (next) => {
      items = [...next];
    }),
  };
}

describe('CategoryUseCase', () => {
  it('filters categories by section when provided', async () => {
    const repo = createMockRepo([
      { id: 'c1', name: 'VR & Games', slug: 'vr-and-games', section: 'projects', order: 1 },
      { id: 'c2', name: 'Game Dev & XR', slug: 'game-dev-and-xr', section: 'skills', order: 1 },
    ]);
    const cache: CacheRevalidatorPort = { revalidatePortfolio: vi.fn(), revalidateTag: vi.fn() };
    const useCase = new CategoryUseCase(repo, cache);

    const projectsCats = await useCase.getAll('projects');
    expect(projectsCats).toHaveLength(1);
    expect(projectsCats[0].name).toBe('VR & Games');
  });

  it('creates, updates, and deletes a category while revalidating portfolio cache', async () => {
    const repo = createMockRepo();
    const cache: CacheRevalidatorPort = { revalidatePortfolio: vi.fn(), revalidateTag: vi.fn() };
    const useCase = new CategoryUseCase(repo, cache);

    const { id } = await useCase.create({ name: 'Cloud Ops', section: 'skills', order: 5 });
    expect(id).toBeTruthy();

    await useCase.update({ id, name: 'Cloud & DevOps', section: 'skills' });
    const list = await useCase.getAll('skills');
    expect(list[0].name).toBe('Cloud & DevOps');

    await useCase.delete(id);
    expect(await useCase.getAll()).toHaveLength(0);
    expect(cache.revalidatePortfolio).toHaveBeenCalledTimes(3);
  });

  it('throws ValidationError when creating without name or updating without id', async () => {
    const repo = createMockRepo();
    const cache: CacheRevalidatorPort = { revalidatePortfolio: vi.fn(), revalidateTag: vi.fn() };
    const useCase = new CategoryUseCase(repo, cache);

    await expect(useCase.create({ name: '   ', section: 'projects' })).rejects.toThrow(
      ValidationError
    );
    await expect(useCase.update({ id: '', name: 'Test' })).rejects.toThrow(ValidationError);
  });
});
