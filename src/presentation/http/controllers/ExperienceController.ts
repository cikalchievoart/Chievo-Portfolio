import type { ExperienceUseCase } from '@application/use-cases/portfolio/ExperienceUseCase';
import { HttpResponse } from '../HttpResponse';

export class ExperienceController {
  constructor(private readonly experienceUseCase: ExperienceUseCase) {}

  async list() {
    try {
      const data = await this.experienceUseCase.getAll();
      return HttpResponse.ok({ success: true, data });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to load experiences');
    }
  }

  async create(request: Request) {
    try {
      const body = await request.json();
      const { id } = await this.experienceUseCase.create(body);
      return HttpResponse.created({ success: true, message: 'Experience created in D1', id });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to create experience');
    }
  }

  async update(request: Request) {
    try {
      const body = await request.json();
      await this.experienceUseCase.update(body);
      return HttpResponse.ok({ success: true, message: 'Experience updated in D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to update experience');
    }
  }

  async remove(request: Request) {
    try {
      const { searchParams } = new URL(request.url);
      await this.experienceUseCase.delete(searchParams.get('id'));
      return HttpResponse.ok({ success: true, message: 'Experience deleted from D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to delete experience');
    }
  }
}
