import type { SkillUseCase } from '@application/use-cases/portfolio/SkillUseCase';
import { HttpResponse } from '../HttpResponse';

export class SkillController {
  constructor(private readonly skillUseCase: SkillUseCase) {}

  async list() {
    try {
      const data = await this.skillUseCase.getAll();
      return HttpResponse.ok({ success: true, data });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to load skills');
    }
  }

  async create(request: Request) {
    try {
      const body = await request.json();
      const { id } = await this.skillUseCase.create(body);
      return HttpResponse.created({ success: true, message: 'Skill created in D1', id });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to create skill');
    }
  }

  async update(request: Request) {
    try {
      const body = await request.json();
      await this.skillUseCase.update(body);
      return HttpResponse.ok({ success: true, message: 'Skill updated in D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to update skill');
    }
  }

  async remove(request: Request) {
    try {
      const { searchParams } = new URL(request.url);
      await this.skillUseCase.delete(searchParams.get('id'), searchParams.get('name'));
      return HttpResponse.ok({ success: true, message: 'Skill deleted from D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to delete skill');
    }
  }
}
