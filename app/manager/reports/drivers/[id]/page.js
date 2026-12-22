import Link from 'next/link';
import { requirePermission } from '@/lib/auth';
import { getDriverReportData } from '@/lib/db/drivers';
import PrintReportButton from '@/components/PrintReportButton';

function formatDateTime(dateText) {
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

function getTripMinutes(startedAt, endedAt) {
  if (!startedAt || !endedAt) {
    return 0;
  }
  const startTime = new Date(startedAt.replace(' ', 'T') + 'Z').getTime();
  const endTime = new Date(endedAt.replace(' ', 'T') + 'Z').getTime();
  return Math.max(1, Math.round((endTime - startTime) / 60000));
}

function formatTotalMinutes(totalMinutes) {
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  return `${hours} h ${remainingMinutes} min`;
}

export default async function DriverReportPage({ params }) {
  await requirePermission('reports');
  const {id} = await params;
  const reportData =getDriverReportData(Number(id));

  if (!reportData) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/10 p-6">
        <p className="text-lg font-semibold">Driver not found.</p>
        <Link
          href="/manager/drivers"
          className="mt-3 inline-block text-sm text-purple-300 underline"
        >
          Back to Drivers
        </Link>
      </div>
    );
  }

  const { driver, trips, alerts, idleAlerts } = reportData;

  const totalDistance = trips.reduce(
    (runningTotal, trip) => runningTotal + trip.distance_km,
    0
  );
  const totalFuelLiters = (totalDistance * 0.12).toFixed(1);
  const totalDrivingMinutes = trips.reduce(
    (runningTotal, trip) =>
      runningTotal + getTripMinutes(trip.started_at, trip.ended_at),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/manager/drivers"
            className="print:hidden text-xs text-purple-300 underline hover:text-white"
          >
            &larr; Back to Drivers
          </Link>
          <h2 className="mt-1 text-2xl font-bold">
            Driver Report - {driver.name}
          </h2>
          <p className="text-sm text-blue-200">
            Phone: {driver.phone || '-'} · Vehicle:{' '}
            {driver.plate ? `${driver.plate} (${driver.vehicle_type})` : 'None'}
          </p>
        </div>

        <PrintReportButton label="Export Driver PDF" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Total Distance</p>
          <p className="mt-1 text-2xl font-bold">{totalDistance} km</p>
          <p className="mt-0.5 text-xs text-blue-200">{trips.length} trips</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Est. Fuel Consumption</p>
          <p className="mt-1 text-2xl font-bold">{totalFuelLiters} L</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Total Trip Time</p>
          <p className="mt-1 text-2xl font-bold">
            {formatTotalMinutes(totalDrivingMinutes)}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-xs text-blue-200">Total Alerts</p>
          <p className="mt-1 text-2xl font-bold text-red-400">{alerts.length}</p>
          <p className="mt-0.5 text-xs text-yellow-300">
            {idleAlerts.length} idle events
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-white/10 p-5">
          <h3 className="text-base font-semibold">
            Alerts History ({alerts.length})
          </h3>

          {alerts.length === 0 ? (
            <p className="mt-3 text-sm text-blue-200">
              No alerts recorded for this driver.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10 text-sm">
              {alerts.map((alertItem) => (
                <li key={alertItem.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{alertItem.message}</span>
                    <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs capitalize text-red-300">
                      {alertItem.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-blue-200">
                    {formatDateTime(alertItem.created_at)} · Status:{' '}
                    {alertItem.status}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-white/10 bg-white/10 p-5">
          <h3 className="text-base font-semibold">
            Idle Events ({idleAlerts.length})
          </h3>

          {idleAlerts.length === 0 ? (
            <p className="mt-3 text-sm text-blue-200">
              No idle events recorded for this driver.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10 text-sm">
              {idleAlerts.map((idleItem) => (
                <li key={idleItem.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="font-semibold text-yellow-300">
                    {idleItem.message}
                  </p>
                  <p className="mt-1 text-xs text-blue-200">
                    When: {formatDateTime(idleItem.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-white/10 bg-white/10 p-5">
        <h3 className="text-base font-semibold">
          Completed Trips ({trips.length})
        </h3>

        {trips.length === 0 ? (
          <p className="mt-3 text-sm text-blue-200">No completed trips yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-white/10 text-blue-200">
                <tr>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">From</th>
                  <th className="py-2 pr-3">Destination</th>
                  <th className="py-2 pr-3">Purpose</th>
                  <th className="py-2 pr-3">Distance</th>
                  <th className="py-2">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {trips.map((trip) => (
                  <tr key={trip.id} className="odd:bg-white/[0.04]">
                    <td className="py-2.5 pr-3 text-blue-200">
                      {formatDateTime(trip.started_at)}
                    </td>
                    <td className="py-2.5 pr-3">{trip.origin}</td>
                    <td className="py-2.5 pr-3 font-semibold">
                      {trip.destination}
                    </td>
                    <td className="py-2.5 pr-3 text-blue-200">
                      {trip.purpose}
                    </td>
                    <td className="py-2.5 pr-3">{trip.distance_km} km</td>
                    <td className="py-2.5 text-blue-200">
                      {formatTotalMinutes(
                        getTripMinutes(trip.started_at, trip.ended_at)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
