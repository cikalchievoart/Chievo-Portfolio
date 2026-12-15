import { createMediaContainer } from '@composition/MediaContainer';
import type { R2BucketLike } from '@infrastructure/storage/R2MediaStorageAdapter';

/**
 * @swagger
 * /api/upload:
 *   post:
 *     summary: Upload media asset to Cloudflare R2 Bucket
 *     tags:
 *       - Media Uploads
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Media uploaded successfully
 *       400:
 *         description: No file provided
 */
export async function POST(request: Request) {
  const env = (request as { env?: { R2_BUCKET?: R2BucketLike } }).env || {};
  return createMediaContainer(env.R2_BUCKET).mediaController.upload(request);
}
