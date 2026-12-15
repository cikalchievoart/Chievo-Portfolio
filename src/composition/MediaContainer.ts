import { MediaUseCase } from '@application/use-cases/media/MediaUseCase';
import { JoseTokenService } from '@infrastructure/security/JoseTokenService';
import {
  R2MediaStorageAdapter,
  type R2BucketLike,
} from '@infrastructure/storage/R2MediaStorageAdapter';
import { MediaController } from '@presentation/http/controllers/MediaController';

export function createMediaContainer(r2Binding?: R2BucketLike) {
  const storage = new R2MediaStorageAdapter(r2Binding);
  const tokenService = new JoseTokenService();
  const mediaUseCase = new MediaUseCase(storage, tokenService);

  return {
    mediaUseCase,
    mediaController: new MediaController(mediaUseCase),
  };
}
