import { requireRole } from '@/lib/auth';
import { getDriverReportData } from '@/lib/db/drivers';
import DriverStatsClient from '@/components/DriverStatsClient';

export default async function DriverStatsPage() {
  const user = await requireRole('driver');
  const reportData = getDriverReportData(user.driver_id);

  const trips = reportData ? reportData.trips : [];
  const alerts = reportData ? reportData.alerts : [];
  const idleAlerts = reportData ? reportData.idleAlerts : [];

  return (
    <DriverStatsClient
      driverName={user.username}
      trips={trips}
      alerts={alerts}
      idleAlerts={idleAlerts}
    />
  );
}
