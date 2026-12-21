'use client';
import FormError from './FormError';
import DetailsCard from './DetailsCard';
import { useState } from 'react';
import { AlertTriangle, Plus } from 'lucide-react';
import { createVehicleAction } from '@/app/actions';

const STATUS_BADGES = {
  moving: 'bg-green-500/20 text-green-300',
  idle: 'bg-yellow-500/20 text-yellow-300',
  alert: 'bg-red-500/20 text-red-300',
};

function getFuelBarColor(fuelPercent) {
  if (fuelPercent >= 50) {
    return 'bg-green-500';
  }
  if (fuelPercent >= 25) {
    return 'bg-yellow-400';
  }
  return 'bg-red-500';
}

export default function VehiclesClient({ vehicles }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formError, setFormError] = useState('')

  const filterChips = [
    { key: 'all', label: 'All' },
    { key: 'moving', label: 'Moving' },
    { key: 'idle', label: 'Idle' },
    { key: 'alert', label: 'Alert' },
  ];

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesStatus =
      statusFilter === 'all' || vehicle.status === statusFilter;
    const query = searchText.toLowerCase();
    const matchesSearch =
      vehicle.plate.toLowerCase().includes(query) ||
      vehicle.type.toLowerCase().includes(query) ||
      (vehicle.driver_name &&
        vehicle.driver_name.toLowerCase().includes(query));

    return matchesStatus && matchesSearch;
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <input
          type="text"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search plate, type, or driver..."
          className="w-full max-w-xs rounded-lg bg-white/10 px-3 py-2 text-sm text-white placeholder-blue-200/60 outline-none ring-1 ring-white/15 focus:ring-gce"
        />

        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-gce px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <Plus size={16} />
            Add Vehicle
          </button>

          <div className="flex flex-wrap gap-2">
            {filterChips.map((chip) => {
              const isSelected = statusFilter === chip.key;

              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setStatusFilter(chip.key)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-gce text-white'
                      : 'bg-white/10 text-blue-100 hover:bg-white/20'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section className="mt-6 rounded-xl border border-white/10 bg-white/10 p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-white/10 text-blue-200">
              <tr>
                <th className="py-2 pr-4">Plate</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Driver</th>
                <th className="py-2 pr-4">Speed</th>
                <th className="py-2 pr-4">Fuel</th>
                <th className="py-2 pr-4">Trips / Distance</th>
                <th className="py-2 pr-4">Alerts</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {filteredVehicles.map((vehicle) => (
                <tr
                  key={vehicle.id}
                  className="odd:bg-white/[0.04] hover:bg-white/10"
                >
                  <td className="py-3 pr-4 font-semibold">{vehicle.plate}</td>
                  <td className="py-3 pr-4 text-blue-200">{vehicle.type}</td>
                  <td className="py-3 pr-4">
                    {vehicle.driver_name || 'Unassigned'}
                  </td>
                  <td className="py-3 pr-4">{vehicle.speed} km/h</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 overflow-hidden rounded-full bg-black/30">
                        <div
                          className={`h-full rounded-full ${getFuelBarColor(vehicle.fuel)}`}
                          style={{ width: `${vehicle.fuel}%` }}
                        />
                      </div>
                      <span className="text-blue-200">{vehicle.fuel}%</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-blue-200">
                    <strong className="text-white">
                      {vehicle.completed_trips}
                    </strong>{' '}
                    trips · {vehicle.total_distance_km} km
                  </td>
                  <td className="py-3 pr-4">
                    {vehicle.active_alerts > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-600/25 px-2 py-0.5 font-semibold text-red-300">
                        <AlertTriangle size={12} />
                        {vehicle.active_alerts}
                      </span>
                    ) : (
                      <span className="text-blue-200/100">0</span>
                    )}
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_BADGES[vehicle.status]}`}
                    >
                      {vehicle.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredVehicles.length === 0 && (
            <p className="py-6 text-center text-sm text-blue-200">
              No matching vehicles.
            </p>
          )}
        </div>
      </section>

      <DetailsCard
  isOpen={showAddModal}
  onClose={() => setShowAddModal(false)}
  title="Add New Vehicle"
  subtitle="Register a new vehicle into the GCE fleet"
>
  <form
    action={async (formData) => {
      const result = await createVehicleAction(formData);
       if (result?.error) {
        setFormError(result.error);
        return;
      }
      setFormError('');
      setShowAddModal(false);
    }}
    className="space-y-3 text-sm"
  >
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-xs text-blue-200">Plate Number</label>
        <input
          name="plate"
          required
          placeholder="e.g. 25-44556"
          className="mt-1 w-full rounded-lg bg-white/10 px-3 py-2 text-white outline-none ring-1 ring-white/20 focus:ring-gce"
        />
      </div>

      <div>
        <label className="block text-xs text-blue-200">Vehicle Type</label>
        <select
          name="type"
          required
          className="mt-1 w-full rounded-lg bg-gce-dark px-3 py-2 text-white outline-none ring-1 ring-white/20"
        >
          <option value="Pickup">Pickup</option>
          <option value="Van">Van</option>
          <option value="Truck">Truck</option>
          <option value="Sedan">Sedan</option>
        </select>
      </div>
    </div>

    <div>
      <label className="block text-xs text-blue-200">Fuel (%)</label>
      <input
        name="fuel"
        type="number"
        min="0"
        max="100"
        defaultValue="100"
        className="mt-1 w-full rounded-lg bg-white/10 px-3 py-2 text-white outline-none ring-1 ring-white/20 focus:ring-gce"
      />
    </div>
    <FormError message={formError} />
    <button
      type="submit"
      className="mt-2 w-full rounded-lg bg-gce py-2 font-semibold text-white hover:opacity-90"
    >
      Save Vehicle
    </button>
  </form>
</DetailsCard>
    </div>
  );
}
