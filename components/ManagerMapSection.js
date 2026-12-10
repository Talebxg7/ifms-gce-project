'use client';

import { useState } from 'react';
import { Gauge, Fuel, Car } from 'lucide-react';
import FleetMap from '@/components/FleetMapLoader';

const STATUS_DOTS = {
  moving: 'bg-green-500',
  idle: 'bg-yellow-400',
  alert: 'bg-red-500',
};

const STATUS_TEXT = {
  moving: 'text-green-400',
  idle: 'text-yellow-300',
  alert: 'text-red-400',
};

function getInitials(driverName) {
  return driverName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export default function ManagerMapSection({ vehicles}) {
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [hoveredVehicleId, setHoveredVehicleId] = useState(null);
  const [flyTrigger, setFlyTrigger] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');

  const allCount = vehicles.length;
  const movingCount = vehicles.filter(
    (vehicle) => vehicle.status === 'moving'
  ).length;
  const idleCount = vehicles.filter(
    (vehicle) => vehicle.status === 'idle'
  ).length;
  const alertCount = vehicles.filter(
    (vehicle) => vehicle.status === 'alert'
  ).length;

  const filterChips =  [
    { key: 'all', label: 'All', count: allCount, color :'text-white' },
    { key: 'moving', label: 'Moving', count: movingCount, color :'text-green-400' },
    { key: 'idle', label: 'Idle', count: idleCount, color : 'text-yellow-300' },
    { key: 'alert', label: 'Alert', count: alertCount, color : 'text-red-400' },
  ];

  const visibleVehicles = vehicles.filter(
    (vehicle) => statusFilter === 'all' || vehicle.status === statusFilter
  );

  function handleShowInMap(vehicleId) {
    setSelectedVehicleId(vehicleId);
    setFlyTrigger((previousCount) => previousCount + 1);

  }

  return (
    <div className="grid gap-6 lg:grid-cols-[65%_1fr]">
      <div>
        <FleetMap
          vehicles={visibleVehicles}
          selectedVehicleId={selectedVehicleId}
          hoveredVehicleId={hoveredVehicleId}
          flyTrigger={flyTrigger}
          onSelectVehicle={setSelectedVehicleId}
          onHoverVehicle={setHoveredVehicleId}
        />
      </div>

      <section className="flex h-[480px] flex-col rounded-xl bg-white/10 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Active Drivers</h2>
          <span className="text-xs text-blue-200">
            {movingCount} of {allCount} moving
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {filterChips.map((chip) => {
            const isSelected = statusFilter === chip.key;

            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => setStatusFilter(chip.key)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-gce text-white'
                    : `bg-white/10 ${chip.color} hover:bg-white/20`
                }`}
              >
                <span>{chip.label}</span>
                <span className="rounded-full bg-black/30 px-1.5 py-0.5 text-[11px]">
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {visibleVehicles.map((vehicle) => {
            const isHighlighted =
              vehicle.id === selectedVehicleId ||
              vehicle.id === hoveredVehicleId;

            return (
              <div
                key={vehicle.id}
                onMouseEnter={() => setHoveredVehicleId(vehicle.id)}
                onMouseLeave={() => setHoveredVehicleId(null)}
                className={`rounded-xl border p-3.5 transition ${
                  isHighlighted
                    ? 'border-purple-400 bg-purple-500/20'
                    : 'border-white/10 bg-black/20 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600/40 text-xs font-bold">
                      {getInitials(vehicle.driver_name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        {vehicle.driver_name}
                      </p>
                      <p className="text-xs text-blue-200">{vehicle.plate}</p>
                    </div>
                  </div>

                  <span
                    className={`flex items-center gap-1.5 text-xs font-semibold capitalize ${STATUS_TEXT[vehicle.status]}`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${STATUS_DOTS[vehicle.status]}`}
                    />
                    {vehicle.status}
                  </span>
                </div>

                <div className="mt-3 text-xs">
                  {vehicle.trip_destination ? (
                    <>
                      <p className="font-semibold text-white">
                        {vehicle.trip_destination}
                      </p>
                      <p className="text-blue-200">{vehicle.trip_purpose}</p>
                    </>
                  ) : (
                    <p className="text-blue-200/70">No active approved trip</p>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-4 text-xs text-blue-200">
                  <span className="flex items-center gap-1">
                    <Gauge size={14} />
                    {vehicle.speed} km/h
                  </span>
                  <span className="flex items-center gap-1">
                    <Fuel size={14} />
                    Fuel {vehicle.fuel}%
                  </span>
                  <span className="flex items-center gap-1">
                    <Car size={14} />
                     {vehicle.type}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleShowInMap(vehicle.id)}
                  className="mt-3 w-full rounded-lg bg-gce py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  Show in map
                </button>
              </div>
            );
          })}

          {visibleVehicles.length === 0 && (
            <p className="py-6 text-center text-sm text-blue-200">
              No drivers in this status.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
