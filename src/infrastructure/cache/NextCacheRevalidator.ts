import { revalidatePath, revalidateTag } from 'next/cache';
import type { CacheRevalidatorPort } from '@domain/ports/CacheRevalidatorPort';

export class NextCacheRevalidator implements CacheRevalidatorPort {
  revalidatePortfolio(): void {
    try {
      revalidatePath('/');
    } catch {
      // Outside Next.js request lifecycle (e.g., CLI/unit contexts)
    }
  }

  revalidateTag(tag: string): void {
    revalidateTag(tag, 'max');
  }
}
