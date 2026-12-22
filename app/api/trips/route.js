import { NextResponse } from 'next/server';
import { isApiAuthorized } from '@/lib/apiAuth';
import { getCompletedTrips } from '@/lib/db/trips';

export async function GET(request) {
  const authorized = await isApiAuthorized(request);
  if (!authorized) {
    return NextResponse.json(
      { error: 'Unauthorized. Sign in or provide a valid x-api-key header.' },
      { status: 401 }
    );
  }

  const driverIdParam = request.nextUrl.searchParams.get('driverId');
  const limitParam = request.nextUrl.searchParams.get('limit');

  let driverId = null;
  if (driverIdParam !== null) {
    driverId = Number(driverIdParam);
    if (!Number.isInteger(driverId) || driverId <= 0) {
      return NextResponse.json(
        { error: 'driverId must be a positive integer.' },
        { status: 400 }
      );
    }
  }

  let limit = null;
  if (limitParam !== null) {
    limit = Number(limitParam);
    if (!Number.isInteger(limit) || limit <= 0) {
      return NextResponse.json(
        { error: 'limit must be a positive integer.' },
        { status: 400 }
      );
    }
  }

  let trips = getCompletedTrips();

  if (driverId) {
    trips = trips.filter((tripItem) => tripItem.driver_id === driverId);
  }

  if (limit) {
    trips = trips.slice(0, limit);
  }

  return NextResponse.json({
    count: trips.length,
    trips,
  });
}
