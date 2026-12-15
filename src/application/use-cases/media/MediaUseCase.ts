import type { MediaAsset } from '@domain/entities/MediaAsset';
import { UnauthorizedError } from '@domain/errors/UnauthorizedError';
import { ValidationError } from '@domain/errors/ValidationError';
import type { MediaStoragePort } from '@domain/ports/MediaStoragePort';
import type { TokenServicePort } from '@domain/ports/TokenServicePort';
import type { UploadMediaDto } from '../../dto/MediaDto';

export class MediaUseCase {
  constructor(
    private readonly mediaStorage: MediaStoragePort,
    private readonly tokenService: TokenServicePort
  ) {}

  async upload(token: string | null, dto: UploadMediaDto): Promise<MediaAsset> {
    if (!token) {
      throw new UnauthorizedError('Unauthorized');
    }
    const session = await this.tokenService.verify(token);
    if (!session) {
      throw new UnauthorizedError('Unauthorized');
    }
    if (!dto.file) {
      throw new ValidationError('No file provided in request');
    }

    const fileName =
      dto.fileName ||
      (dto.file instanceof File ? dto.file.name : 'upload.webp');

    return this.mediaStorage.upload(dto.file, fileName, dto.folder || 'portfolio');
  }
}
