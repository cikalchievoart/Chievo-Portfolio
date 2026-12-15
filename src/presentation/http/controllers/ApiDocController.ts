import { NextResponse } from 'next/server';
import { HttpResponse } from '../HttpResponse';

export class ApiDocController {
  constructor(private readonly loadSpec: () => Promise<Record<string, unknown>>) {}

  async getSpec() {
    try {
      const spec = await this.loadSpec();
      return NextResponse.json(spec);
    } catch (error) {
      return HttpResponse.error(error, 'Failed to generate OpenAPI specification');
    }
  }
}
