import type { GalleryUseCase } from '@application/use-cases/portfolio/GalleryUseCase';
import { HttpResponse } from '../HttpResponse';

export class GalleryController {
  constructor(private readonly galleryUseCase: GalleryUseCase) {}

  async list() {
    try {
      const data = await this.galleryUseCase.getAll();
      return HttpResponse.ok({ success: true, data });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to load gallery');
    }
  }

  async create(request: Request) {
    try {
      const body = await request.json();
      const { id } = await this.galleryUseCase.create(body);
      return HttpResponse.created({ success: true, message: 'Gallery item created in D1', id });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to create gallery item');
    }
  }

  async update(request: Request) {
    try {
      const body = await request.json();
      await this.galleryUseCase.update(body);
      return HttpResponse.ok({ success: true, message: 'Gallery item updated in D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to update gallery item');
    }
  }

  async remove(request: Request) {
    try {
      const { searchParams } = new URL(request.url);
      await this.galleryUseCase.delete(searchParams.get('id'));
      return HttpResponse.ok({ success: true, message: 'Gallery item deleted from D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to delete gallery item');
    }
  }
}
