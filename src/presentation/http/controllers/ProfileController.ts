import type { ProfileUseCase } from '@application/use-cases/portfolio/ProfileUseCase';
import { HttpResponse } from '../HttpResponse';

export class ProfileController {
  constructor(private readonly profileUseCase: ProfileUseCase) {}

  async show() {
    try {
      const data = await this.profileUseCase.get();
      return HttpResponse.ok({ success: true, data });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to load profile');
    }
  }

  async update(request: Request) {
    try {
      const body = await request.json();
      const data = await this.profileUseCase.update(body);
      return HttpResponse.ok({ success: true, message: 'Profile updated in D1', data });
    } catch (error) {
      return HttpResponse.error(error, 'Failed to update profile');
    }
  }
}
