export class SlugValueObject {
  public static create(input: string, fallback = 'item', uniqueSuffix?: string): string {
    const base = input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const normalized = base || fallback;
    return uniqueSuffix ? `${normalized}-${uniqueSuffix}` : normalized;
  }
}
