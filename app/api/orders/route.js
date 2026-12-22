import { NextResponse } from 'next/server';
import { isApiAuthorized } from '@/lib/apiAuth';
import { getOrders, hasActiveTrip, createOrder } from '@/lib/db/orders';
import { isVehicleAvailable } from '@/lib/db/vehicles';

const ALLOWED_ORDER_STATUSES = [
  'pending',
  'approved',
  'in_progress',
  'completed',
  'rejected',
];

export async function GET(request) {
  const authorized = await isApiAuthorized(request);
  if (!authorized) {
    return NextResponse.json(
      { error: 'Unauthorized. Sign in or provide a valid x-api-key header.' },
      { status: 401 }
    );
  }

  const statusFilter = request.nextUrl.searchParams.get('status');

  if (statusFilter && !ALLOWED_ORDER_STATUSES.includes(statusFilter)) {
    return NextResponse.json(
      {
        error:
          'Invalid status. Use pending, approved, in_progress, completed, or rejected.',
      },
      { status: 400 }
    );
  }

  let orders = getOrders();

  if (statusFilter) {
    orders = orders.filter((orderItem) => orderItem.status === statusFilter);
  }

  return NextResponse.json({
    count: orders.length,
    orders,
  });
}

export async function POST(request) {
  const authorized = await isApiAuthorized(request);
  if (!authorized) {
    return NextResponse.json(
      { error: 'Unauthorized. Sign in or provide a valid x-api-key header.' },
      { status: 401 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid JSON body.' },
      { status: 400 }
    );
  }

  const vehicleId = Number(body.vehicleId);
  const driverId = Number(body.driverId);
  const destination =
    typeof body.destination === 'string' ? body.destination.trim() : '';
  const purpose = typeof body.purpose === 'string' ? body.purpose.trim() : '';

  if (
    !Number.isInteger(vehicleId) ||
    vehicleId <= 0 ||
    !Number.isInteger(driverId) ||
    driverId <= 0 ||
    !destination ||
    !purpose
  ) {
    return NextResponse.json(
      {
        error:
          'vehicleId (integer), driverId (integer), destination, and purpose are required.',
      },
      { status: 400 }
    );
  }

  if (hasActiveTrip(driverId)) {
    return NextResponse.json(
      { error: `Driver #${driverId} already has an active or pending trip.` },
      { status: 409 }
    );
  }

  if (!isVehicleAvailable(vehicleId)) {
    return NextResponse.json(
      { error: `Vehicle #${vehicleId} is not available right now.` },
      { status: 409 }
    );
  }

  createOrder(vehicleId, driverId, destination, purpose);

  return NextResponse.json(
    {
      message: 'Trip request created successfully.',
      order: { vehicleId, driverId, destination, purpose, status: 'pending' },
    },
    { status: 201 }
  );
}
