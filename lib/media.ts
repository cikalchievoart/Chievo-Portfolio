/**
 * Normalizes image paths so relative static images and cloud R2 URLs load properly across all routes.
 */
export function formatMediaUrl(url?: string | null): string {
  if (!url) return '/images/mahakarya1.png';
  
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  
  return `/${trimmed}`;
}
