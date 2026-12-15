import type { ProjectUseCase } from '@application/use-cases/portfolio/ProjectUseCase';
import { HttpResponse } from '../HttpResponse';

export class ProjectController {
  constructor(private readonly projectUseCase: ProjectUseCase) {}

  async list() {
    try {
      const data = await this.projectUseCase.getAll();
      return HttpResponse.ok({ success: true, data });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to load projects');
    }
  }

  async create(request: Request) {
    try {
      const body = await request.json();
      const { id } = await this.projectUseCase.create(body);
      return HttpResponse.created({ success: true, message: 'Project created in D1', id });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to create project');
    }
  }

  async update(request: Request) {
    try {
      const body = await request.json();
      await this.projectUseCase.update(body);
      return HttpResponse.ok({ success: true, message: 'Project updated successfully in D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to update project');
    }
  }

  async remove(request: Request) {
    try {
      const { searchParams } = new URL(request.url);
      await this.projectUseCase.delete(searchParams.get('id'));
      return HttpResponse.ok({ success: true, message: 'Project deleted from D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to delete project');
    }
  }
}
