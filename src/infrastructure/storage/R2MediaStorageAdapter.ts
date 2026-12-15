import type { MediaAsset } from '@domain/entities/MediaAsset';
import type { MediaStoragePort } from '@domain/ports/MediaStoragePort';
import { getAppEnv } from '../config/AppEnvConfig';

export interface R2BucketLike {
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | ReadableStream,
    options?: { httpMetadata?: { contentType?: string } }
  ): Promise<unknown>;
  get(key: string): Promise<unknown>;
  delete(key: string): Promise<unknown>;
}

export class R2MediaStorageAdapter implements MediaStoragePort {
  constructor(private readonly r2Binding?: R2BucketLike) {}

  async upload(file: File | Blob, fileName: string, folder = 'portfolio'): Promise<MediaAsset> {
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `${folder}/${Date.now()}-${sanitizedFileName}`;
    const arrayBuffer = await file.arrayBuffer();
    const mimeType = file.type || 'application/octet-stream';

    if (this.r2Binding) {
      await this.r2Binding.put(key, arrayBuffer, {
        httpMetadata: {
          contentType: mimeType,
        },
      });

      const { r2PublicUrl } = getAppEnv();
      const publicUrl = r2PublicUrl ? `${r2PublicUrl}/${key}` : `/api/assets/${key}`;

      return {
        key,
        url: publicUrl,
        size: file.size,
        mimeType,
      };
    }

    return {
      key,
      url: `/images/${sanitizedFileName}`,
      size: file.size,
      mimeType,
    };
  }
}
