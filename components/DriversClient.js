'use client';

import FormError from '@/components/FormError';
import DetailsCard from '@/components/DetailsCard';
import { useState } from 'react';
import { Phone, Car, Route, Gauge, Plus } from 'lucide-react';
import { createDriverAction } from '@/app/actions';

const STATUS_BADGES = {
  moving: 'bg-green-500/20 text-green-300',
  idle: 'bg-yellow-500/20 text-yellow-300',
  alert: 'bg-red-500/20 text-red-300',
};

function getInitials(driverName) {
  return driverName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export default function DriversClient({ drivers }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [formError, setFormError] = useState('');

  const filterChips = [
    { key: 'all', label: 'All' },
    { key: 'moving', label: 'Moving' },
    { key: 'idle', label: 'Idle' },
    { key: 'alert', label: 'Alert' },
  ];

  const filteredDrivers = drivers.filter((driver) => {
    const matchesStatus =
      statusFilter === 'all' || driver.vehicle_status === statusFilter;
    const query = searchText.toLowerCase();
    const matchesSearch =
      driver.name.toLowerCase().includes(query) ||
      (driver.phone && driver.phone.includes(query)) ||
      (driver.plate && driver.plate.toLowerCase().includes(query));

    return matchesStatus && matchesSearch;
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <input
          type="text"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search driver, phone, or plate..."
          className="w-full max-w-xs rounded-lg bg-white/10 px-3 py-2 text-sm text-white placeholder-blue-200/60 outline-none ring-1 ring-white/15 focus:ring-gce"
        />

        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-gce px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <Plus size={16} />
            Add Driver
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

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredDrivers.map((driver) => (
          <div
            key={driver.id}
            onClick={() => setSelectedDriver(driver)}
            className="cursor-pointer rounded-xl border border-white/10 bg-white/10 p-5 transition hover:border-purple-400"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-600/40 text-sm font-bold">
                  {getInitials(driver.name)}
                </div>

                <div>
                  <h3 className="font-semibold">{driver.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-blue-200">
                    <Phone size={12} />
                    {driver.phone || 'No phone'}
                  </p>
                </div>
              </div>

              {driver.vehicle_status && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize
                    ${STATUS_BADGES[driver.vehicle_status]}`}
                >
                  {driver.vehicle_status}
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-black/20 px-3 py-2 text-xs text-blue-100">
              <Car size={15} className="text-purple-300" />
              {driver.plate ? (
                <span>
                  <strong>{driver.plate}</strong> · {driver.vehicle_type}
                </span>
              ) : (
                <span className="text-blue-200/70">No vehicle assigned</span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
              <div className="flex items-center gap-2 text-blue-200">
                <Route size={14} className="text-green-400" />
                <span>
                  <strong className="text-white">{driver.completed_trips}</strong>{' '}
                  trips
                </span>
              </div>

              <div className="flex items-center gap-2 text-blue-200">
                <Gauge size={14} className="text-purple-300" />
                <span>
                  <strong className="text-white">
                    {driver.total_distance_km} km
                  </strong>{' '}
                  driven
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredDrivers.length === 0 && (
        <p className="mt-6 text-center text-sm text-blue-200">
          No matching drivers.
        </p>
      )}
      <DetailsCard
  isOpen={Boolean(selectedDriver)}
  onClose={() => setSelectedDriver(null)}
  title={selectedDriver ? selectedDriver.name : ''}
  subtitle={
    selectedDriver
      ? `Phone: ${selectedDriver.phone || 'N/A'}`
      : ''
  }
  reportHref={
    selectedDriver ? `/manager/reports/drivers/${selectedDriver.id}` : null
  }
  reportLabel="Full Driver Report"
>
  {selectedDriver && (
    <div className="space-y-4 text-sm">
      <div>
        <p className="text-xs font-semibold uppercase text-purple-300">
          Personal Info
        </p>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-blue-200">Full Name</p>
            <p className="font-semibold">{selectedDriver.name}</p>
          </div>
          <div>
            <p className="text-xs text-blue-200">Phone</p>
            <p className="font-semibold">{selectedDriver.phone || '-'}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 pt-3">
        <p className="text-xs font-semibold uppercase text-purple-300">
          Assigned Vehicle
        </p>
        {selectedDriver.plate ? (
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-blue-200">Plate & Type</p>
              <p className="font-semibold">
                {selectedDriver.plate} ({selectedDriver.vehicle_type})
              </p>
            </div>
            <div>
              <p className="text-xs text-blue-200">Status</p>
              <p className="font-semibold capitalize">
                {selectedDriver.vehicle_status}
              </p>
            </div>
            <div>
              <p className="text-xs text-blue-200">Live Speed</p>
              <p className="font-semibold">
                {selectedDriver.vehicle_speed} km/h
              </p>
            </div>
            <div>
              <p className="text-xs text-blue-200">Fuel Level</p>
              <p className="font-semibold">
                {selectedDriver.vehicle_fuel}%
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-blue-200">No vehicle assigned.</p>
        )}
      </div>
    </div>
  )}
</DetailsCard>

<DetailsCard
  isOpen={showAddModal}
  onClose={() => setShowAddModal(false)}
  title="Add New Driver"
  subtitle="Creates a driver profile and login account"
>
  <form
    action={async (formData) => {
      const result = await createDriverAction(formData);
      if (result?.error) {
        setFormError(result.error);
        return;
      }
        setFormError('');
        setShowAddModal(false);
    }}
    className="space-y-3 text-sm"
  >
    <div>
      <label className="block text-xs text-blue-200">Full Name</label>
      <input
        name="name"
        required
        placeholder="Add Your Name Here"
        className="mt-1 w-full rounded-lg bg-white/10 px-3 py-2 text-white outline-none ring-1 ring-white/20 focus:ring-gce"
      />
    </div>

    <div>
      <label className="block text-xs text-blue-200">Phone</label>
      <input
        name="phone"
        required
        placeholder="e.g. 079*******"
        className="mt-1 w-full rounded-lg bg-white/10 px-3 py-2 text-white outline-none ring-1 ring-white/20 focus:ring-gce"
      />
    </div>

    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-xs text-blue-200">Login Username</label>
        <input
          name="username"
          required
          placeholder="e.g. ziad"
          className="mt-1 w-full rounded-lg bg-white/10 px-3 py-2 text-white outline-none ring-1 ring-white/20 focus:ring-gce"
        />
      </div>

      <div>
        <label className="block text-xs text-blue-200">Password</label>
        <input
          name="password"
          type="password"
          required
          className="mt-1 w-full rounded-lg bg-white/10 px-3 py-2 text-white outline-none ring-1 ring-white/20 focus:ring-gce"
        />
      </div>
    </div>

    <FormError message={formError} />
    <button
      type="submit"
      className="mt-2 w-full rounded-lg bg-gce py-2 font-semibold text-white hover:opacity-90"
    >
      Save Driver
    </button>
  </form>
  </DetailsCard>
    </div>
  );
}
