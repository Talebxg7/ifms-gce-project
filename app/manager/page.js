import { requirePermission } from '@/lib/auth';
import {
  getActiveTripVehicles,
  getPendingOrders,
  getActiveAlerts,
  getRecentActivity,
  getCompletedTrips,
} from '@/lib/db';
import LiveSimulationToggle from '@/components/LiveSimulationToggle';
import ManagerMapSection from '@/components/ManagerMapSection';
import DashboardCardsRow from '@/components/DashboardCardsRow';
import LatestTripsTable from '@/components/LatestTripsTable';

export default async function HomePage() {
  await requirePermission('dashboard');
  const vehicles = getActiveTripVehicles();
  const pendingOrders = getPendingOrders(5);
  const activeAlerts = getActiveAlerts(5);
  const recentActivity = getRecentActivity(5);
  const latestTrips = getCompletedTrips(8);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <LiveSimulationToggle hasActiveVehicles={vehicles.length > 0} />
      </div>

      <ManagerMapSection
        vehicles={vehicles}
      />

      <DashboardCardsRow
        pendingOrders={pendingOrders}
        activeAlerts={activeAlerts}
        recentActivity={recentActivity}
      />

      <LatestTripsTable trips={latestTrips} />
    </div>
  );
}
