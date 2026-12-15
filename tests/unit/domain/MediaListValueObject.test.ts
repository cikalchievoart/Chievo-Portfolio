import { describe, expect, it } from 'vitest';
import { MediaListValueObject } from '@domain/value-objects/MediaListValueObject';

describe('MediaListValueObject', () => {
  it('prefers non-empty string arrays and trims entries', () => {
    expect(
      MediaListValueObject.parseImages([' /images/a.png ', '/images/b.png'])
    ).toEqual(['/images/a.png', '/images/b.png']);
  });

  it('parses JSON stringified arrays and comma-separated lists', () => {
    expect(
      MediaListValueObject.parseImages('["/images/one.png", "/images/two.png"]')
    ).toEqual(['/images/one.png', '/images/two.png']);

    expect(
      MediaListValueObject.parseImages('/images/x.png, /images/y.png')
    ).toEqual(['/images/x.png', '/images/y.png']);
  });

  it('falls back cleanly to defaultFallback, singleUrl, and emptyFallback', () => {
    expect(
      MediaListValueObject.parseImages(null, '/images/single.png', ['/images/default.png'])
    ).toEqual(['/images/default.png']);

    expect(
      MediaListValueObject.parseImages([], '/images/single.png', [])
    ).toEqual(['/images/single.png']);

    expect(
      MediaListValueObject.parseImages([], undefined, [], '/images/fallback.jpg')
    ).toEqual(['/images/fallback.jpg']);
  });
});
