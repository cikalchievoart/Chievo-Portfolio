import { describe, expect, it } from 'vitest';
import {
  extractGoogleDriveFileId,
  getGoogleDriveViewUrl,
  normalizeEmbedUrl,
} from '@presentation/shared/lib/embedUrlUtil';

describe('embedUrlUtil', () => {
  it('extracts Google Drive file IDs from /preview, /view, and ?id= URLs', () => {
    expect(
      extractGoogleDriveFileId('https://drive.google.com/file/d/1zgbOR-qbHRm0lotWOVWwUbqcm_EL8VDj/preview')
    ).toBe('1zgbOR-qbHRm0lotWOVWwUbqcm_EL8VDj');

    expect(
      extractGoogleDriveFileId('https://drive.google.com/file/d/1wIdemcbPuNke-AauVveo_epg4kZE0ccP/view?usp=sharing')
    ).toBe('1wIdemcbPuNke-AauVveo_epg4kZE0ccP');

    expect(
      extractGoogleDriveFileId('https://drive.google.com/open?id=1abcDEF_123')
    ).toBe('1abcDEF_123');
  });

  it('normalizes Google Drive URLs to /preview and leaves YouTube embeds intact', () => {
    expect(
      normalizeEmbedUrl(
        'https://drive.google.com/file/d/1wIdemcbPuNke-AauVveo_epg4kZE0ccP/view?usp=sharing',
        'gdrive'
      )
    ).toBe('https://drive.google.com/file/d/1wIdemcbPuNke-AauVveo_epg4kZE0ccP/preview');

    expect(
      normalizeEmbedUrl('https://www.youtube.com/embed/jSHufoJGI6M?si=test', 'youtube')
    ).toBe('https://www.youtube.com/embed/jSHufoJGI6M?si=test');
  });

  it('builds a clean Google Drive /view URL for fallback opening', () => {
    expect(
      getGoogleDriveViewUrl('https://drive.google.com/file/d/1zgbOR-qbHRm0lotWOVWwUbqcm_EL8VDj/preview')
    ).toBe('https://drive.google.com/file/d/1zgbOR-qbHRm0lotWOVWwUbqcm_EL8VDj/view');

    expect(getGoogleDriveViewUrl('https://www.youtube.com/embed/abc')).toBeNull();
  });
});
