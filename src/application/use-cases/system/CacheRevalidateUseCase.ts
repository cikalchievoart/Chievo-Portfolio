import { ValidationError } from '@domain/errors/ValidationError';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';

export class CacheRevalidateUseCase {
  constructor(private readonly cacheRevalidator: CacheRevalidatorPort) {}

  execute(tag: string | null): { revalidated: boolean; tag: string; now: number } {
    if (!tag) {
      throw new ValidationError('Missing tag parameter');
    }

    this.cacheRevalidator.revalidateTag(tag);
    this.cacheRevalidator.revalidatePortfolio();

    return {
      revalidated: true,
      tag,
      now: Date.now(),
    };
  }
}
