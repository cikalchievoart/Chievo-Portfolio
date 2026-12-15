import { createApiDocController } from '@composition/SystemContainer';

export async function GET() {
  return createApiDocController().getSpec();
}
