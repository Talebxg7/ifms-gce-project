'use client';

import { useState } from 'react';
import {
  Check,
  Map,
  Droplet,
  Clock,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

function parseUtcDate(dateText) {
  if (!dateText) {
    return null;
  }
  return new Date(dateText.replace(' ', 'T') + 'Z');
}

function getTripMinutes(startedAt, endedAt) {
  const startDate = parseUtcDate(startedAt);
  const endDate = parseUtcDate(endedAt);
  if (!startDate || !endDate) {
    return 0;
  }
  return Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / 60000));
}

function formatTotalMinutes(totalMinutes) {
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  return `${hours} h ${remainingMinutes} min`;
}

function formatShortDate(dateText) {
  const parsedDate = parseUtcDate(dateText);
  if (!parsedDate) {
    return '';
  }
  return parsedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function calculateSafetyScore(alertCount, idleEventCount) {
  const alertPenalty = alertCount * 10;
  const idlePenalty = idleEventCount * 5;
  return Math.max(0, 100 - alertPenalty - idlePenalty);
}

export default function DriverStatsClient({
  driverName,
  trips,
  alerts,
  idleAlerts,
}) {
  const [rangeFilter, setRangeFilter] = useState('all');

  const nowTime = Date.now();
  const rangeLimitsMs = {
    all: Infinity,
    '30d': 30 * 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
  };
  const maxAgeMs = rangeLimitsMs[rangeFilter];

  const filteredTrips = trips.filter((tripItem) => {
    if (maxAgeMs === Infinity) {
      return true;
    }
    const endDate = parseUtcDate(tripItem.ended_at);
    return endDate ? nowTime - endDate.getTime() <= maxAgeMs : false;
  });

  const filteredAlerts = alerts.filter((alertItem) => {
    if (maxAgeMs === Infinity) {
      return true;
    }
    const createdDate = parseUtcDate(alertItem.created_at);
    return createdDate ? nowTime - createdDate.getTime() <= maxAgeMs : true;
  });

  const filteredIdleAlerts = idleAlerts.filter((alertItem) => {
    if (maxAgeMs === Infinity) {
      return true;
    }
    const createdDate = parseUtcDate(alertItem.created_at);
    return createdDate ? nowTime - createdDate.getTime() <= maxAgeMs : true;
  });

  const totalDistanceKm = filteredTrips.reduce(
    (sum, tripItem) => sum + (tripItem.distance_km || 0),
    0
  );
  const estimatedFuelNumber = totalDistanceKm * 0.12;
  const estimatedFuelLiters = estimatedFuelNumber.toFixed(1);
  const litersPer100Km =
    totalDistanceKm > 0
      ? ((estimatedFuelNumber / totalDistanceKm) * 100).toFixed(0)
      : '0';

  const totalMinutes = filteredTrips.reduce(
    (sum, tripItem) => sum + getTripMinutes(tripItem.started_at, tripItem.ended_at),
    0
  );

  const safetyScore = calculateSafetyScore(
    filteredAlerts.length,
    filteredIdleAlerts.length
  );

  const ringRadius = 54;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (safetyScore / 100) * ringCircumference;
  const ringStrokeColor =
    safetyScore >= 80 ? '#22c55e' : safetyScore >= 50 ? '#f59e0b' : '#ef4444';

  const chartTrips = [...filteredTrips].slice(0, 6).reverse();
  const maxTripDistance = Math.max(
    1,
    ...chartTrips.map((tripItem) => tripItem.distance_km || 0)
  );
  const averageDistanceKm =
    filteredTrips.length > 0
      ? (totalDistanceKm / filteredTrips.length).toFixed(1)
      : '0';

  const destinationMap = {};
  for (const tripItem of filteredTrips) {
    const place = tripItem.destination;
    if (!destinationMap[place]) {
      destinationMap[place] = { destination: place, count: 0, distanceKm: 0 };
    }
    destinationMap[place].count += 1;
    destinationMap[place].distanceKm += tripItem.distance_km || 0;
  }

  const topDestinations = Object.values(destinationMap)
    .sort((firstItem, secondItem) => secondItem.count - firstItem.count)
    .slice(0, 5);

  const maxDestinationCount =
    topDestinations.length > 0 ? topDestinations[0].count : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Stats</h1>
          <p className="mt-1 text-sm text-blue-200">
            Personal driving performance and safety overview for{' '}
            <span className="capitalize">{driverName}</span>
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.06] p-1">
          {[
            { id: 'all', label: 'All time' },
            { id: '30d', label: '30 days' },
            { id: '7d', label: '7 days' },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setRangeFilter(option.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                rangeFilter === option.id
                  ? 'bg-gce text-white'
                  : 'text-blue-200 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-blue-200">Completed trips</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/20 text-purple-300">
              <Check size={16} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">{filteredTrips.length}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-blue-200">Total distance</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
              <Map size={16} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">
            {totalDistanceKm}{' '}
            <span className="text-base font-normal text-blue-200">km</span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-blue-200">Est. fuel used</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
              <Droplet size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-3xl font-bold">
              {estimatedFuelLiters}{' '}
              <span className="text-base font-normal text-blue-200">L</span>
            </p>
            <span className="text-xs text-blue-200/75">
              {litersPer100Km} L / 100 km
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-blue-200">Total driving time</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500/20 text-fuchsia-300">
              <Clock size={16} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold">
            {formatTotalMinutes(totalMinutes)}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-white/[0.06] p-6">
          <h2 className="text-base font-semibold">Safety score</h2>

          <div className="mt-5 flex flex-wrap items-center gap-6">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={ringRadius}
                  fill="none"
                  stroke={ringStrokeColor}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">{safetyScore}</span>
                <span className="text-[11px] text-blue-200">of 100</span>
              </div>
            </div>

            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-black/25 px-4 py-3 text-sm">
                <span className="text-blue-200">Total alerts</span>
                <strong className="text-lg">{filteredAlerts.length}</strong>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-black/25 px-4 py-3 text-sm">
                <span className="text-blue-200">Idle events</span>
                <strong className="text-lg">{filteredIdleAlerts.length}</strong>
              </div>
            </div>
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              <ShieldCheck size={18} />
              <span>No safety alerts recorded. Great driving!</span>
            </div>
          ) : (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              <AlertTriangle size={18} />
              <span>
                {filteredAlerts.length} alert(s) recorded. Review speed and idle
                time to improve your score.
              </span>
            </div>
          )}
        </section>

        <section className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.06] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Distance per trip</h2>
            <span className="text-xs text-blue-200">
              Average {averageDistanceKm} km
            </span>
          </div>

          <div className="mt-6 flex flex-1 items-end gap-4">
            {chartTrips.map((tripItem, index) => {
              const barHeightPercent = Math.max(
                18,
                Math.round(((tripItem.distance_km || 0) / maxTripDistance) * 100)
              );
              const isLatest = index === chartTrips.length - 1;

              return (
                <div
                  key={tripItem.id}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="text-xs font-semibold text-white">
                    {tripItem.distance_km} km
                  </span>
                  <div className="flex h-36 w-14 items-end">
                    <div
                      style={{ height: `${barHeightPercent}%` }}
                      className={`w-full rounded-t-xl transition-all ${
                        isLatest ? 'bg-gce' : 'bg-purple-400/75'
                      }`}
                    />
                  </div>
                  <span className="text-[11px] text-blue-200/80">
                    #{tripItem.id} · {formatShortDate(tripItem.ended_at)}
                  </span>
                </div>
              );
            })}

            {chartTrips.length < 5 && (
              <div className="flex h-40 flex-1 items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 text-center text-xs text-blue-200/60">
                More trips will fill this chart
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-white/10 bg-white/[0.06] p-6">
        <h2 className="text-base font-semibold">Top destinations</h2>

        {topDestinations.length === 0 ? (
          <p className="mt-3 text-sm text-blue-200">
            No completed trips in this time range.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {topDestinations.map((entry, index) => {
              const barWidthPercent = Math.max(
                12,
                Math.round((entry.count / maxDestinationCount) * 100)
              );

              return (
                <div
                  key={entry.destination}
                  className="flex flex-wrap items-center gap-4"
                >
                  <div className="flex w-36 items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-500/25 text-xs font-bold text-purple-200">
                      {index + 1}
                    </span>
                    <span className="truncate text-sm font-medium capitalize">
                      {entry.destination}
                    </span>
                  </div>

                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{ width: `${barWidthPercent}%` }}
                      className="h-full rounded-full bg-gce"
                    />
                  </div>

                  <span className="w-32 text-right text-xs text-blue-200">
                    {entry.count} {entry.count === 1 ? 'trip' : 'trips'} ·{' '}
                    {entry.distanceKm} km
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
