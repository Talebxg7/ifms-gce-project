'use client';

import { Download, Printer } from 'lucide-react';

function getFuelBarColor(fuelPercent) {
  if (fuelPercent >= 50) {
    return 'bg-green-500';
  }
  if (fuelPercent >= 25) {
    return 'bg-yellow-400';
  }
  return 'bg-red-500';
}

export default function ReportsClient({
  destinations,
  drivers,
  vehicles,
  trips,
}) {
  const totalTrips = trips.length;
  const totalDistance = trips.reduce(
    (runningTotal, trip) => runningTotal + trip.distance_km,
    0
  );
  const averageFuel =
    vehicles.length > 0
      ? Math.round(
          vehicles.reduce(
            (runningTotal, vehicle) => runningTotal + vehicle.fuel,
            0
          ) / vehicles.length
        )
      : 0;
  const idleVehiclesCount = vehicles.filter(
    (vehicle) => vehicle.status === 'idle'
  ).length;

  const maxDestinationTrips = Math.max(
    1,
    ...destinations.map((item) => item.trip_count)
  );
  const maxDriverDistance = Math.max(
    1,
    ...drivers.map((driver) => driver.total_distance_km)
  );
  const maxVehicleDistance = Math.max(
    1,
    ...vehicles.map((vehicle) => vehicle.total_distance_km)
  );

  function handleExportCsv() {
    const headers = [
      'Date',
      'Driver',
      'Vehicle',
      'From',
      'Destination',
      'Purpose',
      'Distance (km)',
      'Status',
    ];

    const rows = trips.map((trip) => [
      trip.started_at,
      trip.driver_name,
      trip.plate,
      trip.origin,
      trip.destination,
      trip.purpose,
      trip.distance_km,
      trip.status,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const downloadUrl = URL.createObjectURL(blob);
    const linkElement = document.createElement('a');
    linkElement.href = downloadUrl;
    linkElement.download = 'gce-fleet-report.csv';
    linkElement.click();
    URL.revokeObjectURL(downloadUrl);
  }

  function handleExportPdf() {
    window.print();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Insights & Reports</h2>
          <p className="mt-1 text-sm text-blue-200">
            Destinations, fuel levels, idle vehicles, and trips per driver &
            vehicle
          </p>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20"
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="flex items-center gap-2 rounded-lg bg-gce px-4 py-2 text-sm font-semibold hover:opacity-90"
          >
            <Printer size={16} />
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Completed Trips</p>
          <p className="mt-1 text-2xl font-bold">{totalTrips}</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Total Distance</p>
          <p className="mt-1 text-2xl font-bold">{totalDistance} km</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Average Fleet Fuel</p>
          <p className="mt-1 text-2xl font-bold">{averageFuel}%</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Currently Idle Vehicles</p>
          <p className="mt-1 text-2xl font-bold">{idleVehiclesCount}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">

        <section className="rounded-xl border border-white/10 bg-white/10 p-5">
          <h3 className="text-base font-semibold">Top Destinations</h3>
          <div className="mt-4 space-y-3">
            {destinations.map((item) => {
              const barWidth = Math.round(
                (item.trip_count / maxDestinationTrips) * 100
              );

              return (
                <div key={item.destination}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{item.destination}</span>
                    <span className="text-blue-200">
                      {item.trip_count} trips · {item.total_distance_km} km
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/30">
                    <div
                      className="h-full rounded-full bg-gce"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-white/10 p-5">
          <h3 className="text-base font-semibold">Fuel & Idle Overview</h3>
          <div className="mt-4 space-y-3">
            {vehicles.map((vehicle) => (
              <div key={vehicle.id}>
                <div className="flex justify-between text-xs">
                  <span className="font-medium">
                    {vehicle.plate} · {vehicle.driver_name}
                  </span>
                  <span className="capitalize text-blue-200">
                    {vehicle.status} · {vehicle.fuel}%
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/30">
                  <div
                    className={`h-full rounded-full ${getFuelBarColor(vehicle.fuel)}`}
                    style={{ width: `${vehicle.fuel}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-white/10 p-5">
          <h3 className="text-base font-semibold">Trips & Distance per Driver</h3>
          <div className="mt-4 space-y-3">
            {drivers.map((driver) => {
              const barWidth = Math.round(
                (driver.total_distance_km / maxDriverDistance) * 100
              );

              return (
                <div key={driver.id}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{driver.name}</span>
                    <span className="text-blue-200">
                      {driver.completed_trips} trips · {driver.total_distance_km} km
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/30">
                    <div
                      className="h-full rounded-full bg-green-500"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-white/10 p-5">
          <h3 className="text-base font-semibold">Trips & Distance per Vehicle</h3>
          <div className="mt-4 space-y-3">
            {vehicles.map((vehicle) => {
              const barWidth = Math.round(
                (vehicle.total_distance_km / maxVehicleDistance) * 100
              );

              return (
                <div key={vehicle.id}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">
                      {vehicle.plate} ({vehicle.type})
                    </span>
                    <span className="text-blue-200">
                      {vehicle.completed_trips} trips ·{' '}
                      {vehicle.total_distance_km} km
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/30">
                    <div
                      className="h-full rounded-full bg-purple-400"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
