import { NextResponse } from 'next/server';
import { isApiAuthorized } from '@/lib/apiAuth';
import { getCurrentUser } from '@/lib/auth';
import { getTripTrailById } from '@/lib/db/trips';

export async function GET(request, { params }) {
  const { id } = await params;
  const tripId = Number(id);

  if (!Number.isInteger(tripId) || tripId <= 0) {
    return NextResponse.json({ error: 'Invalid trip ID.' }, { status: 400 });
  }

  const trailData = getTripTrailById(tripId);
  if (!trailData) {
    return NextResponse.json(
      { error: `Trip #${tripId} not found.` },
      { status: 404 }
    );
  }

  const isStaffOrKey = await isApiAuthorized(request);
  if (!isStaffOrKey) {
    const user = await getCurrentUser();
    const isTripOwner =
      user && user.role === 'driver' && user.driver_id === trailData.driverId;

    if (!isTripOwner) {
      return NextResponse.json(
        { error: 'Unauthorized. Sign in or provide a valid x-api-key header.' },
        { status: 401 }
      );
    }
  }

  return NextResponse.json({
    tripId: trailData.tripId,
    count: trailData.routePoints.length,
    routePoints: trailData.routePoints,
  });
}
