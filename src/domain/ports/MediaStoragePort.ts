import type { MediaAsset } from '../entities/MediaAsset';

export interface MediaStoragePort {
  upload(file: File | Blob, fileName: string, folder?: string): Promise<MediaAsset>;
}
