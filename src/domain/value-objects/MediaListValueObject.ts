export class MediaListValueObject {
  public static parseImages(
    rawImages: unknown,
    singleUrl?: string | null,
    defaultFallback: string[] = [],
    emptyFallback = '/images/mahakarya1.png'
  ): string[] {
    if (Array.isArray(rawImages) && rawImages.length > 0) {
      return rawImages.map((item) => String(item).trim()).filter(Boolean);
    }

    if (typeof rawImages === 'string' && rawImages.trim()) {
      const trimmed = rawImages.trim();
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        if (trimmed.includes(',')) {
          return trimmed
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        }
        return [trimmed];
      }
    }

    if (defaultFallback && defaultFallback.length > 0) {
      return defaultFallback;
    }

    if (singleUrl && singleUrl.trim()) {
      return [singleUrl.trim()];
    }

    return [emptyFallback];
  }
}
