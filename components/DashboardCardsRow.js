import {
  Gauge,
  Clock,
  MapPinOff,
  Fuel,
  Navigation,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Flag,
} from 'lucide-react';
import { setOrderStatusAction, acknowledgeAlertAction } from '@/app/actions';
import { formatTimeAgo } from '@/lib/dateFormat';
import DashboardCard from '@/components/ui/DashboardCard';
import SmallButton from '@/components/ui/SmallButton';

const ALERT_ICONS = {
  speeding: Gauge,
  idle_too_long: Clock,
  geofence_exit: MapPinOff,
  low_fuel: Fuel,
};

const ACTIVITY_STYLES = {
  trip_started: { icon: Navigation, color: 'text-green-400' },
  order_approved: { icon: CheckCircle2, color: 'text-purple-400' },
  order_rejected: { icon: XCircle, color: 'text-yellow-300' },
  alert_raised: { icon: AlertTriangle, color: 'text-red-400' },
  trip_completed: { icon: Flag, color: 'text-green-400' },
};

export default function DashboardCardsRow({
  pendingOrders,
  activeAlerts,
  recentActivity,
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">

      <DashboardCard
        title="Pending Orders"
        viewAllHref="/manager/orders"
        isEmpty={pendingOrders.length === 0}
        emptyMessage="No pending orders."
      >
        {pendingOrders.map((order) => (
          <div
            key={order.id}
            className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {order.driver_name}
              </p>
              <p className="truncate text-xs text-blue-200">
                {order.destination} · {order.purpose}
              </p>
              <p className="mt-0.5 text-[11px] text-blue-200/70">
                {formatTimeAgo(order.created_at)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {order.status === 'pending' ? (
                <>
                  <form
                    action={setOrderStatusAction.bind(null, order.id, 'approved')}
                  >
                    <SmallButton variant="approve">Approve</SmallButton>
                  </form>
                  <form
                    action={setOrderStatusAction.bind(null, order.id, 'rejected')}
                  >
                    <SmallButton variant="reject">Reject</SmallButton>
                  </form>
                </>
              ) : (
                <span className="rounded-md border border-purple-400/50 bg-purple-500/20 px-2.5 py-1 text-xs font-semibold text-purple-200">
                  Waiting to Start
                </span>
              )}
            </div>
          </div>
        ))}
      </DashboardCard>

      <DashboardCard
        title="Active Alerts"
        badge={activeAlerts.length}
        viewAllHref="/manager/vehicles"
        isEmpty={activeAlerts.length === 0}
        emptyMessage="No active alerts."
      >
        {activeAlerts.map((alertItem) => {
          const AlertIcon = ALERT_ICONS[alertItem.type] || AlertTriangle;
          const severityColor =
            alertItem.severity === 'high' ? 'text-red-400' : 'text-yellow-300';

          return (
            <div
              key={alertItem.id}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <AlertIcon
                  size={16}
                  className={`mt-0.5 shrink-0 ${severityColor}`}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {alertItem.message}
                  </p>
                  <p className="truncate text-xs text-blue-200">
                    {alertItem.plate} · {alertItem.driver_name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-blue-200/70">
                    {formatTimeAgo(alertItem.created_at)}
                  </p>
                </div>
              </div>

              <form action={acknowledgeAlertAction.bind(null, alertItem.id)}>
                <SmallButton variant="neutral">Acknowledge</SmallButton>
              </form>
            </div>
          );
        })}
      </DashboardCard>

      <DashboardCard
        title="Recent Activity"
        viewAllHref="/manager/trips"
        isEmpty={recentActivity.length === 0}
        emptyMessage="No recent activity."
      >
        {recentActivity.map((activity) => {
          const styleInfo = ACTIVITY_STYLES[activity.type] || {
            icon: Clock,
            color: 'text-blue-300',
          };
          const ActivityIcon = styleInfo.icon;

          return (
            <div
              key={activity.id}
              className="flex items-start gap-2.5 py-3 first:pt-0 last:pb-0"
            >
              <ActivityIcon
                size={15}
                className={`mt-0.5 shrink-0 ${styleInfo.color}`}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium">{activity.message}</p>
                <p className="mt-0.5 text-[11px] text-blue-200/70">
                  {formatTimeAgo(activity.created_at)}
                </p>
              </div>
            </div>
          );
        })}
      </DashboardCard>
    </div>
  );
}
