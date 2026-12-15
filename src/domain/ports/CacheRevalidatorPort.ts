export interface CacheRevalidatorPort {
  revalidatePortfolio(): void;
  revalidateTag(tag: string): void;
}
