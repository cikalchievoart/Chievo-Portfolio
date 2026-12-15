export function formatMediaUrl(url?: string | null): string {
  if (!url) return '/images/mahakarya1.png';

  const trimmed = url.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }

  return `/${trimmed}`;
}
