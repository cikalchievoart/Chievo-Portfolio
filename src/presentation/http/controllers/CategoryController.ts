import type { CategorySection } from '@domain/entities/Category';
import type { CategoryUseCase } from '@application/use-cases/portfolio/CategoryUseCase';
import { HttpResponse } from '../HttpResponse';

const VALID_SECTIONS: CategorySection[] = ['projects', 'skills', 'gallery', 'experience'];

export class CategoryController {
  constructor(private readonly categoryUseCase: CategoryUseCase) {}

  async list(request: Request) {
    try {
      const { searchParams } = new URL(request.url);
      const rawSection = searchParams.get('section');
      const section = VALID_SECTIONS.includes(rawSection as CategorySection)
        ? (rawSection as CategorySection)
        : undefined;
      const data = await this.categoryUseCase.getAll(section);
      return HttpResponse.ok({ success: true, data });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to load categories');
    }
  }

  async create(request: Request) {
    try {
      const body = await request.json();
      const { id } = await this.categoryUseCase.create(body);
      return HttpResponse.created({ success: true, message: 'Category created in D1', id });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to create category');
    }
  }

  async update(request: Request) {
    try {
      const body = await request.json();
      await this.categoryUseCase.update(body);
      return HttpResponse.ok({ success: true, message: 'Category updated successfully in D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to update category');
    }
  }

  async remove(request: Request) {
    try {
      const { searchParams } = new URL(request.url);
      await this.categoryUseCase.delete(searchParams.get('id'));
      return HttpResponse.ok({ success: true, message: 'Category deleted from D1' });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to delete category');
    }
  }
}
