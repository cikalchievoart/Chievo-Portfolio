import { NextResponse } from 'next/server';

export class ApiDocController {
  constructor(private readonly loadSpec: () => Promise<Record<string, unknown>>) {}

  async getSpec() {
    const spec = await this.loadSpec();
    return NextResponse.json(spec);
  }
}
