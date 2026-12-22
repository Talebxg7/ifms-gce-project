import { requireRole } from '@/lib/auth';
import { getDriverReportData } from '@/lib/db/drivers';
import DriverTripsClient from '@/components/DriverTripsClient';

export default async function DriverTripsPage() {
  const user = await requireRole('driver');
  const reportData = getDriverReportData(user.driver_id);
  const trips = reportData ? reportData.trips : [];

  return <DriverTripsClient driverName={user.username} trips={trips} />;
}
