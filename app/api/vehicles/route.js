import { NextResponse } from 'next/server';
import { isApiAuthorized } from '@/lib/apiAuth';
import { getVehicles } from '@/lib/db/vehicles';

const ALLOWED_STATUSES = ['moving', 'idle', 'alert'];

export async function GET(request) {
  const authorized = await isApiAuthorized(request);
  if (!authorized) {
    return NextResponse.json(
      { error: 'Unauthorized. Sign in or provide a valid x-api-key header.' },
      { status: 401 }
    );
  }

  const statusFilter = request.nextUrl.searchParams.get('status');

  if (statusFilter && !ALLOWED_STATUSES.includes(statusFilter)) {
    return NextResponse.json(
      { error: 'Invalid status. Use moving, idle, or alert.' },
      { status: 400 }
    );
  }

  let vehicles = getVehicles();

  if (statusFilter) {
    vehicles = vehicles.filter((vehicleItem) => vehicleItem.status === statusFilter);
  }

  return NextResponse.json({
    count: vehicles.length,
    vehicles,
  });
}
