'use client';
import Link from 'next/link';
import DetailsCard from './DetailsCard';
import TripTrailButton from './TripTrailButton';
import { useState } from 'react';

export function formatTripDate(dateText) {
  if (!dateText) {
    return '-';
  }

  const parsedDate = new Date(dateText.replace(' ', 'T') + 'Z');
  return parsedDate.toLocaleString('en-US', {
    timeZone: 'Asia/Amman',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatTripDuration(startedAt, endedAt) {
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

export default function LatestTripsTable({ trips }) {
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [showTrail, setShowTrail] = useState(false);

  function handleSelectTrip(trip) {
    setSelectedTrip(trip);
    setShowTrail(false);
  }

  function handleCloseModal() {
    setSelectedTrip(null);
    setShowTrail(false);
  }

  return (
    <section className="rounded-xl border border-white/10 bg-white/10 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Latest Trips</h2>
        <Link
          href="/manager/trips"
          className="text-xs text-purple-300 underline hover:text-white"
        >
          View all
        </Link>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-white/10 text-blue-200">
            <tr>
              <th className="py-2 pr-3">Date</th>
              <th className="py-2 pr-3">Driver</th>
              <th className="py-2 pr-3">Vehicle</th>
              <th className="py-2 pr-3">From</th>
              <th className="py-2 pr-3">Destination</th>
              <th className="py-2 pr-3">Purpose</th>
              <th className="py-2 pr-3">Distance</th>
              <th className="py-2 pr-3">Duration</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/10">
            {trips.map((trip) => (
              <tr key={trip.id}
                  onClick={() => handleSelectTrip(trip)}
                  className="cursor-pointer odd:bg-white/[0.04] hover:bg-white/10">
                <td className="py-2.5 pr-3 text-blue-200">
                  {formatTripDate(trip.started_at)}
                </td>
                <td className="py-2.5 pr-3 font-semibold">{trip.driver_name}</td>
                <td className="py-2.5 pr-3 text-blue-200">{trip.plate}</td>
                <td className="py-2.5 pr-3">{trip.origin}</td>
                <td className="py-2.5 pr-3">{trip.destination}</td>
                <td className="py-2.5 pr-3 text-blue-200">{trip.purpose}</td>
                <td className="py-2.5 pr-3">{trip.distance_km} km</td>
                <td className="py-2.5 pr-3 text-blue-200">
                  {formatTripDuration(trip.started_at, trip.ended_at)}
                </td>
                <td className="py-2.5">
                  <span className="rounded-full bg-green-500/20 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-green-300">
                    {trip.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {trips.length === 0 && (
          <p className="py-4 text-center text-sm text-blue-200">
            No completed trips yet.
          </p>
        )}
      </div>
      <DetailsCard
  isOpen={Boolean(selectedTrip)}
  onClose={handleCloseModal}
  wide={showTrail}
  title={selectedTrip ? `Trip #${selectedTrip.id}` : ''}
  subtitle={
    selectedTrip
      ? `${selectedTrip.origin} → ${selectedTrip.destination}`
      : ''
  }
  reportHref={
    selectedTrip ? `/manager/reports/trips/${selectedTrip.id}` : null
  }
  reportLabel="View Trip Report"
>
  {selectedTrip && (
    <>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-blue-200">Driver</p>
          <p className="font-semibold">{selectedTrip.driver_name}</p>
        </div>
        <div>
          <p className="text-xs text-blue-200">Vehicle</p>
          <p className="font-semibold">{selectedTrip.plate}</p>
        </div>
        <div>
          <p className="text-xs text-blue-200">From</p>
          <p className="font-semibold">{selectedTrip.origin}</p>
        </div>
        <div>
          <p className="text-xs text-blue-200">Destination</p>
          <p className="font-semibold">{selectedTrip.destination}</p>
        </div>
        <div>
          <p className="text-xs text-blue-200">Purpose</p>
          <p className="font-semibold">{selectedTrip.purpose}</p>
        </div>
        <div>
          <p className="text-xs text-blue-200">Distance</p>
          <p className="font-semibold">{selectedTrip.distance_km} km</p>
        </div>
        <div>
          <p className="text-xs text-blue-200">Duration</p>
          <p className="font-semibold">
            {formatTripDuration(selectedTrip.started_at, selectedTrip.ended_at)}
          </p>
        </div>
        <div>
          <p className="text-xs text-blue-200">Date</p>
          <p className="font-semibold">
            {formatTripDate(selectedTrip.started_at)}
          </p>
        </div>
      </div>

      <TripTrailButton
        key={selectedTrip.id}
        tripId={selectedTrip.id}
        hasTrail={selectedTrip.hasTrail}
        origin={selectedTrip.origin}
        destination={selectedTrip.destination}
        onToggle={setShowTrail}
      />
    </>
  )}
</DetailsCard>
    </section>
  );
}
