import { requirePermission } from '@/lib/auth';
import { getCompletedTrips, getAllDrivers, getVehicles } from '@/lib/db';
import TripHistoryClient from '@/components/TripHistoryClient';

export default async function TripHistoryPage() {
  await requirePermission('trips');
  const trips = getCompletedTrips();
  const drivers = getAllDrivers();
  const vehicles = getVehicles();

  return (
    <div>
      <h2 className="text-2xl font-bold">Trip History</h2>
      <p className="mt-1 text-sm text-blue-200">
        Filter and review all completed fleet trips
      </p>

      <div className="mt-6">
        <TripHistoryClient
          trips={trips}
          drivers={drivers}
          vehicles={vehicles}
        />
      </div>
    </div>
  );
}
