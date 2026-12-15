import { describe, expect, it, vi } from 'vitest';
import { ProfileUseCase } from '@application/use-cases/portfolio/ProfileUseCase';
import type { Profile } from '@domain/entities/Profile';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';
import type { ProfileRepository } from '@domain/ports/ProfileRepository';

describe('ProfileUseCase', () => {
  it('parses comma-separated headlineRoles, persists profile, and invalidates cache', async () => {
    let saved: Profile = {
      name: 'Cikal',
      avatarUrl: '/images/profil.jpg',
      headlineRoles: ['Dev'],
      bio: 'Old bio',
      location: 'Batam',
      status: 'Available',
    };

    const repo: ProfileRepository = {
      get: vi.fn(async () => saved),
      upsert: vi.fn(async (patch) => {
        saved = { ...saved, ...patch };
        return saved;
      }),
    };
    const cache: CacheRevalidatorPort = {
      revalidatePortfolio: vi.fn(),
      revalidateTag: vi.fn(),
    };

    const useCase = new ProfileUseCase(repo, cache);
    const updated = await useCase.update({
      bio: 'New bio',
      headlineRoles: 'Game Programmer, IT Officer',
    });

    expect(updated.bio).toBe('New bio');
    expect(updated.headlineRoles).toEqual(['Game Programmer', 'IT Officer']);
    expect(cache.revalidatePortfolio).toHaveBeenCalledTimes(1);
  });
});
