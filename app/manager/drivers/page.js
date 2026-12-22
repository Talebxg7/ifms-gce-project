import { requirePermission } from '@/lib/auth';
import { getDriversWithStats } from '@/lib/db/drivers';
import DriversClient from '@/components/DriversClient';

export default async function DriversPage() {
  await requirePermission('drivers');
  const drivers = getDriversWithStats();

  return (
    <div>
      <h2 className="text-2xl font-bold">Drivers</h2>
      <p className="mt-1 text-sm text-blue-200">
        Directory of fleet drivers, assigned vehicles, and trip performance
      </p>

      <div className="mt-6">
        <DriversClient drivers={drivers} />
      </div>
    </div>
  );
}
