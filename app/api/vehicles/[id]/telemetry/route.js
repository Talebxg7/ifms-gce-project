import { NextResponse } from 'next/server';
import { isApiAuthorized } from '@/lib/apiAuth';
import { updateVehicleTelemetry } from '@/lib/db/vehicles';

export async function POST(request, { params }) {
  const authorized = await isApiAuthorized(request);
  if (!authorized) {
    return NextResponse.json(
      { error: 'Unauthorized. Sign in or provide a valid x-api-key header.' },
      { status: 401 }
    );
  }

  const { id } = await params;
  const vehicleId = Number(id);

  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    return NextResponse.json(
      { error: 'Invalid vehicle ID.' },
      { status: 400 }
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

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const speed = Number(body.speed);
  const fuel = Number(body.fuel);

  if (Number.isNaN(lat) || lat < -90 || lat > 90) {
    return NextResponse.json(
      { error: 'lat must be a number between -90 and 90.' },
      { status: 400 }
    );
  }

  if (Number.isNaN(lng) || lng < -180 || lng > 180) {
    return NextResponse.json(
      { error: 'lng must be a number between -180 and 180.' },
      { status: 400 }
    );
  }

  if (Number.isNaN(speed) || speed < 0 || speed > 240) {
    return NextResponse.json(
      { error: 'speed must be a number between 0 and 240.' },
      { status: 400 }
    );
  }

  if (Number.isNaN(fuel) || fuel < 0 || fuel > 100) {
    return NextResponse.json(
      { error: 'fuel must be a number between 0 and 100.' },
      { status: 400 }
    );
  }

  const updatedVehicle = updateVehicleTelemetry(
    vehicleId,
    lat,
    lng,
    speed,
    fuel
  );

  if (!updatedVehicle) {
    return NextResponse.json(
      { error: `Vehicle #${vehicleId} not found.` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: 'Telemetry updated successfully.',
    vehicle: updatedVehicle,
  });
}
