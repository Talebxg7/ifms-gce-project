import { getDriversWithStats } from '@/lib/db';
import DriversClient from '@/components/DriversClient';

export default function DriversPage() {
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
