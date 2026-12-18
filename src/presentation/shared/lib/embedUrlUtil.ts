import type { ProjectModalType } from '@domain/entities/Project';

const DRIVE_FILE_PATH_REGEX = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i;
const DRIVE_QUERY_ID_REGEX = /drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i;

export function extractGoogleDriveFileId(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const pathMatch = trimmed.match(DRIVE_FILE_PATH_REGEX);
  if (pathMatch?.[1]) return pathMatch[1];

  const queryMatch = trimmed.match(DRIVE_QUERY_ID_REGEX);
  if (queryMatch?.[1]) return queryMatch[1];

  return null;
}

export function normalizeEmbedUrl(
  url?: string | null,
  modalType?: ProjectModalType
): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (modalType === 'gdrive' || trimmed.toLowerCase().includes('drive.google.com')) {
    const fileId = extractGoogleDriveFileId(trimmed);
    if (fileId) {
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }
  }

  return trimmed;
}

export function getGoogleDriveViewUrl(url?: string | null): string | null {
  const fileId = extractGoogleDriveFileId(url);
  if (!fileId) return null;
  return `https://drive.google.com/file/d/${fileId}/view`;
}
