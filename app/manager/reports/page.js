import { requirePermission } from '@/lib/auth';
import { getTopDestinations, getCompletedTrips } from '@/lib/db/trips';
import { getDriversWithStats } from '@/lib/db/drivers';
import { getVehiclesWithStats } from '@/lib/db/vehicles';
import ReportsClient from '@/components/ReportsClient';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  await requirePermission('reports');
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
