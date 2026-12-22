import { auth } from '@clerk/nextjs/server';

const DEMO_API_KEY = process.env.FLEET_API_KEY || 'gce-demo-api-key';

export async function isApiAuthorized(request) {
  const apiKeyHeader = request.headers.get('x-api-key');
  if (apiKeyHeader && apiKeyHeader === DEMO_API_KEY) {
    return true;
  }

  const { userId } = await auth();
  return Boolean(userId);
}
