'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Map,
  Clock,
  MapPin,
  Search,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import DetailsCard from './DetailsCard';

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

function formatMinutes(totalMinutes) {
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  return `${hours} h ${remainingMinutes} min`;
}

function formatTimeOnly(dateText) {
  const parsedDate = parseUtcDate(dateText);
  if (!parsedDate) {
    return '-';
  }
  return parsedDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatFullDateTime(dateText) {
  const parsedDate = parseUtcDate(dateText);
  if (!parsedDate) {
    return '-';
  }
  return parsedDate.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function getDayGroupLabel(dateText) {
  const parsedDate = parseUtcDate(dateText);
  if (!parsedDate) {
    return 'EARLIER';
  }

  const now = new Date();
  const isToday =
    parsedDate.getFullYear() === now.getFullYear() &&
    parsedDate.getMonth() === now.getMonth() &&
    parsedDate.getDate() === now.getDate();

  const shortDate = parsedDate
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    .toUpperCase();

  return isToday ? `TODAY · ${shortDate}` : `EARLIER · ${shortDate}`;
}

export default function DriverTripsClient({ driverName, trips }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [last30DaysOnly, setLast30DaysOnly] = useState(false);
  const [periodFilter, setPeriodFilter] = useState('all');
  const [selectedTrip, setSelectedTrip] = useState(null);

  const nowTime = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  const filteredTrips = trips.filter((tripItem) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      tripItem.destination.toLowerCase().includes(query) ||
      tripItem.purpose.toLowerCase().includes(query) ||
      tripItem.plate.toLowerCase().includes(query);

    if (!matchesSearch) {
      return false;
    }

    const endDate = parseUtcDate(tripItem.ended_at);
    const ageMs = endDate ? nowTime - endDate.getTime() : Infinity;

    if (last30DaysOnly && ageMs > thirtyDaysMs) {
      return false;
    }

    if (periodFilter === 'week') {
      return ageMs <= sevenDaysMs;
    }
    if (periodFilter === 'earlier') {
      return ageMs > sevenDaysMs;
    }

    return true;
  });

  const totalDistanceKm = filteredTrips.reduce(
    (sum, tripItem) => sum + (tripItem.distance_km || 0),
    0
  );

  const totalMinutes = filteredTrips.reduce(
    (sum, tripItem) => sum + getTripMinutes(tripItem.started_at, tripItem.ended_at),
    0
  );

  const destinationCounts = {};
  for (const tripItem of filteredTrips) {
    const destinationName = tripItem.destination;
    destinationCounts[destinationName] = (destinationCounts[destinationName] || 0) + 1;
  }

  let topDestination = '-';
  let highestCount = 0;
  for (const [destinationName, visitCount] of Object.entries(destinationCounts)) {
    if (visitCount > highestCount) {
      highestCount = visitCount;
      topDestination = destinationName;
    }
  }

  const groupedTrips = [];
  const groupIndexMap = {};

  for (const tripItem of filteredTrips) {
    const label = getDayGroupLabel(tripItem.ended_at);
    if (groupIndexMap[label] === undefined) {
      groupIndexMap[label] = groupedTrips.length;
      groupedTrips.push({ label, items: [] });
    }
    groupedTrips[groupIndexMap[label]].items.push(tripItem);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Trips</h1>
          <p className="mt-1 text-sm text-blue-200">
            Completed trips history for{' '}
            <span className="capitalize">{driverName}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-200/70"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search destination or purpose"
              className="w-64 rounded-xl border border-white/10 bg-white/10 py-2 pl-9 pr-3 text-sm text-white placeholder:text-blue-200/60 focus:border-purple-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setLast30DaysOnly(!last30DaysOnly)}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition ${
              last30DaysOnly
                ? 'border-purple-400 bg-gce text-white'
                : 'border-white/10 bg-white/10 text-blue-100 hover:bg-white/15'
            }`}
          >
            <Calendar size={15} />
            <span>Last 30 days</span>
          </button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
            <Check size={20} />
          </div>
          <div>
            <p className="text-xs text-blue-200">Completed trips</p>
            <p className="mt-1 text-2xl font-bold">{filteredTrips.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
            <Map size={20} />
          </div>
          <div>
            <p className="text-xs text-blue-200">Total distance</p>
            <p className="mt-1 text-2xl font-bold">{totalDistanceKm} km</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-xs text-blue-200">Time on the road</p>
            <p className="mt-1 text-2xl font-bold">
              {formatMinutes(totalMinutes)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300">
            <MapPin size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-blue-200">Top destination</p>
            <p className="mt-1 truncate text-2xl font-bold capitalize">
              {topDestination}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Trip history</h2>

          <div className="flex items-center gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'week', label: 'This week' },
              { id: 'earlier', label: 'Earlier' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setPeriodFilter(chip.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  periodFilter === chip.id
                    ? 'bg-gce text-white'
                    : 'bg-white/10 text-blue-200 hover:bg-white/15'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {groupedTrips.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-white/20 bg-white/[0.03] p-6">
            <div>
              <p className="font-semibold text-white">No trips found</p>
              <p className="mt-1 text-sm text-blue-200">
                Try clearing your search or request a new trip from your portal.
              </p>
            </div>

            <Link
              href="/driver"
              className="rounded-xl bg-gce px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              Request a new trip
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedTrips.map((group) => (
              <div key={group.label} className="space-y-3">
                <p className="text-xs font-semibold tracking-wider text-blue-200/75">
                  {group.label}
                </p>

                <div className="space-y-3">
                  {group.items.map((tripItem) => {
                    const tripMinutes = getTripMinutes(
                      tripItem.started_at,
                      tripItem.ended_at
                    );

                    return (
                      <div
                        key={tripItem.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 transition hover:border-purple-400/40 hover:bg-white/[0.09]"
                      >
                        <div className="flex flex-wrap items-center gap-6">
                          <div className="min-w-[84px]">
                            <p className="text-lg font-bold">#{tripItem.id}</p>
                            <span className="mt-1 inline-block rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                              Completed
                            </span>
                          </div>

                          <div className="flex items-stretch gap-3">
                            <div className="flex flex-col items-center py-1">
                              <span className="h-2.5 w-2.5 rounded-full border-2 border-purple-300" />
                              <span className="my-1 w-px flex-1 border-l border-dashed border-purple-300/60" />
                              <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
                            </div>

                            <div className="space-y-2">
                              <div>
                                <p className="text-[11px] text-blue-200/70">From</p>
                                <p className="text-sm font-semibold">
                                  {tripItem.origin}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] text-blue-200/70">To</p>
                                <p className="text-sm font-semibold capitalize">
                                  {tripItem.destination}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-6">
                          <div>
                            <p className="text-[11px] text-blue-200/70">Purpose</p>
                            <span className="mt-1 inline-block rounded-full bg-purple-500/20 px-3 py-0.5 text-xs font-medium text-purple-200">
                              {tripItem.purpose}
                            </span>
                          </div>

                          <div>
                            <p className="text-[11px] text-blue-200/70">Vehicle</p>
                            <p className="mt-1 text-sm font-semibold">
                              {tripItem.plate}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-blue-200/70">Distance</p>
                            <p className="mt-1 text-base font-bold">
                              {tripItem.distance_km} km
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-blue-200/70">Duration</p>
                            <p className="mt-1 text-base font-bold">
                              {formatMinutes(tripMinutes)}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-blue-200/70">Completed</p>
                            <p className="mt-1 text-sm font-semibold">
                              {formatTimeOnly(tripItem.ended_at)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedTrip(tripItem)}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-blue-200 hover:bg-white/15 hover:text-white"
                            title="View trip details"
                          >
                            <ChevronRight size={18} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-5">
              <div>
                <p className="font-semibold text-white">
                  That&apos;s all your completed trips so far
                </p>
                <p className="mt-0.5 text-sm text-blue-200">
                  New trips appear here as soon as a manager approves and you
                  finish them.
                </p>
              </div>

              <Link
                href="/driver"
                className="rounded-xl bg-gce px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Request a new trip
              </Link>
            </div>
          </div>
        )}
      </section>

      <DetailsCard
        isOpen={Boolean(selectedTrip)}
        onClose={() => setSelectedTrip(null)}
        title={selectedTrip ? `Trip #${selectedTrip.id}` : ''}
        subtitle={
          selectedTrip
            ? `${selectedTrip.origin} → ${selectedTrip.destination}`
            : ''
        }
      >
        {selectedTrip && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-blue-200">Vehicle</p>
              <p className="mt-1 font-semibold">{selectedTrip.plate}</p>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-blue-200">Purpose</p>
              <p className="mt-1 font-semibold">{selectedTrip.purpose}</p>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-blue-200">Distance</p>
              <p className="mt-1 font-semibold">{selectedTrip.distance_km} km</p>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-blue-200">Duration</p>
              <p className="mt-1 font-semibold">
                {formatMinutes(
                  getTripMinutes(selectedTrip.started_at, selectedTrip.ended_at)
                )}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-blue-200">Started At</p>
              <p className="mt-1 font-semibold">
                {formatFullDateTime(selectedTrip.started_at)}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-blue-200">Completed At</p>
              <p className="mt-1 font-semibold">
                {formatFullDateTime(selectedTrip.ended_at)}
              </p>
            </div>
          </div>
        )}
      </DetailsCard>
    </div>
  );
}
