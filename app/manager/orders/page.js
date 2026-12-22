import { requirePermission } from '@/lib/auth';
import { getOrders } from '@/lib/db/orders';
import { setOrderStatusAction } from '@/app/actions';

const STATUS_STYLES = {
  pending: 'bg-yellow-500 text-black',
  approved: 'bg-green-600 text-white',
  in_progress: 'bg-purple-600 text-white',
  rejected: 'bg-red-600 text-white',
  completed: 'bg-blue-600 text-white',
};

export default async function OrdersPage() {
  await requirePermission('orders');
  const orders = getOrders();

  return (
    <div>
      <h2 className="text-2xl font-bold">Movement Orders</h2>
      <p className="mt-1 text-sm text-blue-200">
        Review and approve incoming driver trip requests
      </p>

      {orders.length === 0 && (
        <p className="mt-6 text-blue-200">No trip requests yet.</p>
      )}

      <ul className="mt-6 space-y-3">
        {orders.map((order) => (
          <li
            key={order.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded bg-white/10 p-4"
          >
            <div>
              <p className="font-semibold">
                #{order.id} | {order.plate} | {order.driver_name}
              </p>
              <p className="text-sm text-blue-200">
                To: {order.destination} | {order.purpose}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`rounded px-2 py-1 text-sm ${STATUS_STYLES[order.status]}`}
              >
                {order.status}
              </span>

              {order.status === 'pending' && (
                <>
                  <form
                    action={setOrderStatusAction.bind(null, order.id, 'approved')}
                  >
                    <button className="rounded bg-green-600 px-3 py-1 hover:bg-green-700">
                      Approve
                    </button>
                  </form>
                  <form
                    action={setOrderStatusAction.bind(null, order.id, 'rejected')}
                  >
                    <button className="rounded bg-red-600 px-3 py-1 hover:bg-red-700">
                      Reject
                    </button>
                  </form>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
