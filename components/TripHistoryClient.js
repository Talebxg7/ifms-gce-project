'use client';

import { useState } from 'react';
import { formatTripDate, formatTripDuration } from '@/components/LatestTripsTable';
import DetailsCard from './DetailsCard';
import TripTrailButton from './TripTrailButton';

const ROWS_PER_PAGE = 6;

export default function TripHistoryClient({ trips, drivers, vehicles }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('all');
  const [selectedVehicleId, setSelectedVehicleId] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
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

  const filteredTrips = trips.filter((trip) => {
    const matchesDate = !selectedDate || trip.started_at.startsWith(selectedDate);
    const matchesDriver =
      selectedDriverId === 'all' ||
      String(trip.driver_id) === selectedDriverId;
    const matchesVehicle =
      selectedVehicleId === 'all' ||
      String(trip.vehicle_id) === selectedVehicleId;

    return matchesDate && matchesDriver && matchesVehicle;
  });

  const totalPages = Math.max(1, Math.ceil(filteredTrips.length / ROWS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ROWS_PER_PAGE;
  const paginatedTrips = filteredTrips.slice(
    startIndex,
    startIndex + ROWS_PER_PAGE
  );

  function resetFilters() {
    setSelectedDate('');
    setSelectedDriverId('all');
    setSelectedVehicleId('all');
    setCurrentPage(1);
  }

  return (
    <section className="rounded-xl border border-white/10 bg-white/10 p-5">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs text-blue-200">Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => {
              setSelectedDate(event.target.value);
              setCurrentPage(1);
            }}
            className="mt-1 rounded-lg bg-gce-dark px-3 py-1.5 text-sm text-white ring-1 ring-white/20"
          />
        </div>

        <div>
          <label className="block text-xs text-blue-200">Driver</label>
          <select
            value={selectedDriverId}
            onChange={(event) => {
              setSelectedDriverId(event.target.value);
              setCurrentPage(1);
            }}
            className="mt-1 rounded-lg bg-gce-dark px-3 py-1.5 text-sm text-white ring-1 ring-white/20"
          >
            <option value="all">All drivers</option>
            {drivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-blue-200">Vehicle</label>
          <select
            value={selectedVehicleId}
            onChange={(event) => {
              setSelectedVehicleId(event.target.value);
              setCurrentPage(1);
            }}
            className="mt-1 rounded-lg bg-gce-dark px-3 py-1.5 text-sm text-white ring-1 ring-white/20"
          >
            <option value="all">All vehicles</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.plate} ({vehicle.type})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={resetFilters}
          className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20"
        >
          Clear
        </button>
      </div>

      <div className="mt-5 overflow-x-auto">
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
            {paginatedTrips.map((trip) => (
              <tr
                key={trip.id}
                onClick={() => handleSelectTrip(trip)}
                className="cursor-pointer odd:bg-white/[0.04] hover:bg-white/10"
              >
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

        {paginatedTrips.length === 0 && (
          <p className="py-6 text-center text-sm text-blue-200">
            No trips match these filters.
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-blue-200">
        <span>
          Showing {paginatedTrips.length} of {filteredTrips.length} trips
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((previousPage) => previousPage - 1)}
            className="rounded bg-white/10 px-3 py-1 font-semibold text-white hover:bg-white/20 disabled:opacity-40"
          >
            Previous
          </button>
          <span>
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setCurrentPage((previousPage) => previousPage + 1)}
            className="rounded bg-white/10 px-3 py-1 font-semibold text-white hover:bg-white/20 disabled:opacity-40"
          >
            Next
          </button>
        </div>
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
