import Link from 'next/link';
import { requirePermission } from '@/lib/auth';
import { getTripById } from '@/lib/db/trips';
import PrintReportButton from '@/components/PrintReportButton';

function formatTripDate(dateText) {
  if (!dateText) {
    return '-';
  }
  const parsedDate = new Date(dateText.replace(' ', 'T') + 'Z');
  return parsedDate.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatTripDuration(startedAt, endedAt) {
  if (!startedAt || !endedAt) {
    return '-';
  }
  const startTime = new Date(startedAt.replace(' ', 'T') + 'Z').getTime();
  const endTime = new Date(endedAt.replace(' ', 'T') + 'Z').getTime();
  const totalMinutes = Math.max(1, Math.round((endTime - startTime) / 60000));
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  return `${hours} h ${remainingMinutes} min`;
}

export default async function SingleTripReportPage({ params }) {
  await requirePermission('reports');
  const {id} = await params;
  const trip = getTripById(Number(id));

  if (!trip) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/10 p-6">
        <p className="text-lg font-semibold">Trip not found.</p>
        <Link
          href="/manager/trips"
          className="mt-3 inline-block text-sm text-purple-300 underline"
        >
          Back to Trip History
        </Link>
      </div>
    );
  }

  const estimatedFuelLiters = (trip.distance_km * 0.12).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/manager/trips"
            className="print:hidden text-xs text-purple-300 underline hover:text-white"
          >
            &larr; Back to Trip History
          </Link>
          <h2 className="mt-1 text-2xl font-bold">Trip Report #{trip.id}</h2>
          <p className="text-sm text-blue-200">
            {trip.origin} &rarr; {trip.destination}
          </p>
        </div>

        <PrintReportButton label="Export Trip PDF" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Distance</p>
          <p className="mt-1 text-2xl font-bold">{trip.distance_km} km</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Duration</p>
          <p className="mt-1 text-2xl font-bold">
            {formatTripDuration(trip.started_at, trip.ended_at)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Est. Fuel Used</p>
          <p className="mt-1 text-2xl font-bold">{estimatedFuelLiters} L</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Status</p>
          <p className="mt-1 text-2xl font-bold capitalize text-green-400">
            {trip.status}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-white/10 p-5">
          <h3 className="text-base font-semibold">Trip Information</h3>
          <div className="mt-4 space-y-2 text-sm">
            <p>
              <span className="text-blue-200">From:</span> {trip.origin}
            </p>
            <p>
              <span className="text-blue-200">Destination:</span>{' '}
              {trip.destination}
            </p>
            <p>
              <span className="text-blue-200">Purpose:</span> {trip.purpose}
            </p>
            <p>
              <span className="text-blue-200">Started:</span>{' '}
              {formatTripDate(trip.started_at)}
            </p>
            <p>
              <span className="text-blue-200">Completed:</span>{' '}
              {formatTripDate(trip.ended_at)}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-white/10 p-5">
          <h3 className="text-base font-semibold">Driver & Vehicle</h3>
          <div className="mt-4 space-y-2 text-sm">
            <p>
              <span className="text-blue-200">Driver:</span> {trip.driver_name}
            </p>
            <p>
              <span className="text-blue-200">Phone:</span>{' '}
              {trip.driver_phone || '-'}
            </p>
            <p>
              <span className="text-blue-200">Vehicle Plate:</span> {trip.plate}
            </p>
            <p>
              <span className="text-blue-200">Vehicle Type:</span>{' '}
              {trip.vehicle_type}
            </p>
            <p>
              <span className="text-blue-200">Current Fuel:</span>{' '}
              {trip.vehicle_fuel}%
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
