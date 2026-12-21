import Link from 'next/link';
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

function formatTimeAgo(createdAt) {
  if (!createdAt) {
    return 'Just now';
  }

  const timestamp = new Date(createdAt.replace(' ', 'T') + 'Z');
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp.getTime()) / 1000));

  if (diffSeconds < 60) {
    return 'Just now';
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} d ago`;
}

export default function DashboardCardsRow({
  pendingOrders,
  activeAlerts,
  recentActivity,
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">

      <section className="rounded-xl border border-white/10 bg-white/10 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Pending Orders</h2>
          <Link
            href="/manager/orders"
            className="text-xs text-purple-300 underline hover:text-white"
          >
            View all
          </Link>
        </div>

        <div className="mt-4 divide-y divide-white/10">
          {pendingOrders.length === 0 && (
            <p className="py-4 text-sm text-blue-200">No pending orders.</p>
          )}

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
                      <button className="rounded-md border border-green-500/60 bg-green-600/20 px-2.5 py-1 text-xs font-semibold text-green-300 hover:bg-green-600 hover:text-white">
                        Approve
                      </button>
                    </form>

                    <form
                      action={setOrderStatusAction.bind(null, order.id, 'rejected')}
                    >
                      <button className="rounded-md border border-red-500/60 bg-red-600/20 px-2.5 py-1 text-xs font-semibold text-red-300 hover:bg-red-600 hover:text-white">
                        Reject
                      </button>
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
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-white/10 p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            Active Alerts
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs">
              {activeAlerts.length}
            </span>
          </h2>
          <Link
            href="/manager/vehicles"
            className="text-xs text-purple-300 underline hover:text-white"
          >
            View all
          </Link>
        </div>

        <div className="mt-4 divide-y divide-white/10">
          {activeAlerts.length === 0 && (
            <p className="py-4 text-sm text-blue-200">No active alerts.</p>
          )}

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
                  <AlertIcon size={16} className={`mt-0.5 shrink-0 ${severityColor}`} />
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
                  <button className="shrink-0 rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-gce">
                    Acknowledge
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-white/10 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent Activity</h2>
          <Link
            href="/manager/trips"
            className="text-xs text-purple-300 underline hover:text-white"
          >
            View all
          </Link>
        </div>

        <div className="mt-4 divide-y divide-white/10">
          {recentActivity.length === 0 && (
            <p className="py-4 text-sm text-blue-200">No recent activity.</p>
          )}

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
        </div>
      </section>
    </div>
  );
}
