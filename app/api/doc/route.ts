import { createSystemContainer } from '@composition/SystemContainer';

export async function GET() {
  return createSystemContainer().apiDocController.getSpec();
}
