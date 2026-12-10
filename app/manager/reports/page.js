import {
  getTopDestinations,
  getDriversWithStats,
  getVehiclesWithStats,
  getCompletedTrips,
} from '@/lib/db';
import ReportsClient from '@/components/ReportsClient';

export const dynamic = 'force-dynamic';

export default function ReportsPage() {
  const destinations = getTopDestinations();
  const drivers = getDriversWithStats();
  const vehicles = getVehiclesWithStats();
  const trips = getCompletedTrips();

  return (
    <ReportsClient
      destinations={destinations}
      drivers={drivers}
      vehicles={vehicles}
      trips={trips}
    />
  );
}
