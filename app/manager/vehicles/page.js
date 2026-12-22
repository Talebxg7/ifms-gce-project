import { requirePermission } from '@/lib/auth';
import { getVehiclesWithStats } from '@/lib/db/vehicles';
import VehiclesClient from '@/components/VehiclesClient';

export default async function VehiclesPage() {
  await requirePermission('vehicles');
  const vehicles = getVehiclesWithStats();

  return (
    <div>
      <h2 className="text-2xl font-bold">Vehicles</h2>
      <p className="mt-1 text-sm text-blue-200">
        Live fleet inventory, fuel levels, active alerts, and trip totals
      </p>

      <div className="mt-6">
        <VehiclesClient vehicles={vehicles} />
      </div>
    </div>
  );
}
