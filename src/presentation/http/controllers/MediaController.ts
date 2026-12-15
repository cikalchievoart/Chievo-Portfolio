import type { MediaUseCase } from '@application/use-cases/media/MediaUseCase';
import { HttpAuthContext } from '../HttpAuthContext';
import { HttpResponse } from '../HttpResponse';

export class MediaController {
  constructor(private readonly mediaUseCase: MediaUseCase) {}

  async upload(request: Request) {
    try {
      const token = await HttpAuthContext.extractToken(request);
      const formData = await request.formData();
      const file = formData.get('file') as File | null;

      const asset = await this.mediaUseCase.upload(token, {
        file,
        fileName: file?.name,
        folder: 'portfolio',
      });

      return HttpResponse.ok({
        success: true,
        message: 'File uploaded successfully',
        data: asset,
      });
    } catch (error) {
      return HttpResponse.error(error, 'File upload failed');
    }
  }
}
