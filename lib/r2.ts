/**
 * Cloudflare R2 Storage Helper
 * Interacts with R2 Bucket bindings or fallback public CDN URL.
 */

export interface R2UploadResult {
  key: string;
  url: string;
  size: number;
  mimeType: string;
}

export interface R2BucketLike {
  put(key: string, value: ArrayBuffer | ArrayBufferView | ReadableStream, options?: any): Promise<any>;
  get(key: string): Promise<any>;
  delete(key: string): Promise<any>;
}

export async function uploadToR2Bucket(
  r2Binding: R2BucketLike | any | undefined,
  file: File | Blob,
  fileName: string,
  folder = 'uploads'
): Promise<R2UploadResult> {
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const key = `${folder}/${Date.now()}-${sanitizedFileName}`;
  const arrayBuffer = await file.arrayBuffer();
  const mimeType = file.type || 'application/octet-stream';

  if (r2Binding) {
    // Put object directly into Cloudflare R2 Bucket
    await r2Binding.put(key, arrayBuffer, {
      httpMetadata: {
        contentType: mimeType,
      },
    });

    const publicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL 
      ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}`
      : `/api/assets/${key}`;

    return {
      key,
      url: publicUrl,
      size: file.size,
      mimeType,
    };
  }

  // Fallback for local dev environment without live R2 binding
  return {
    key,
    url: `/images/${sanitizedFileName}`,
    size: file.size,
    mimeType,
  };
}
