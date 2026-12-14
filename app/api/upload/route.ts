import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { uploadToR2Bucket } from '@/lib/r2';
import { verifyJWTToken } from '@/lib/auth';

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
  try {
    const authHeader = request.headers.get('authorization');
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get('jwt_token')?.value;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : cookieToken;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const payload = await verifyJWTToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided in request' },
        { status: 400 }
      );
    }

    // Access Cloudflare environment bindings if available
    const env = (request as any).env || {};
    const r2Binding = env.R2_BUCKET as any;

    const result = await uploadToR2Bucket(r2Binding, file, file.name, 'portfolio');

    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully',
      data: result,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'File upload failed' },
      { status: 500 }
    );
  }
}
