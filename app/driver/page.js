import { requireRole } from '@/lib/auth';
import { getVehicleByDriverId, getAvailableVehicles } from '@/lib/db/vehicles';
import { getOrdersByDriverId } from '@/lib/db/orders';
import { createTripRequestAction, startOrderAction, completeOrderAction } from '@/app/actions';

const STATUS_STYLES = {
  pending: 'bg-yellow-500 text-black',
  approved: 'bg-green-600 text-white',
  in_progress: 'bg-purple-600 text-white',
  rejected: 'bg-red-600 text-white',
  completed: 'bg-blue-600 text-white',
};

export default async function DriverPage() {
  const user = await requireRole('driver');
  const vehicle = getVehicleByDriverId(user.driver_id);
  const orders = getOrdersByDriverId(user.driver_id);
  const availableVehicles = getAvailableVehicles();
  const activeTrip = orders.find((order) =>

    order.status === 'in_progress' ||
    order.status === 'approved' ||
    order.status === 'pending'

  );

  return (
      <div>
        <div>
          <h1 className="text-3xl font-bold capitalize">
            Welcome Back, {user.username}
          </h1>
          <p className="mt-1 text-sm text-blue-200">
            GCE Fleet Management - Driver Portal
          </p>
        </div>

        <section className="mt-6 rounded bg-white/10 p-4">
          <h2 className="text-lg font-semibold">My current vehicle</h2>
          {vehicle ? (
            <p className="mt-1 text-blue-200">
              {vehicle.plate} | {vehicle.type} | Fuel {vehicle.fuel}% |{' '}
              {vehicle.speed} km/h | Status: {vehicle.status}
            </p>
          ) : (
            <p className="mt-1 text-blue-200/80">
              No vehicle currently assigned. Choose an available vehicle below
              to request a trip.
            </p>
          )}
        </section>

        <section className="mt-6">
          <h2 className="text-lg font-semibold">Request a trip</h2>

          {activeTrip ? (
            <div className="mt-3 rounded border border-yellow-500/40 bg-yellow-500/10 p-4 text-sm text-yellow-200">
                {activeTrip.status === 'in_progress' ? (
                <>
                  You are currently on an active trip to{' '}
                  <strong>{activeTrip.destination}</strong>. Please click{' '}
                  <strong>Mark as Completed</strong> below when you arrive.
                </>
              ) : activeTrip.status === 'approved' ? (
                <>
                  Your trip to <strong>{activeTrip.destination}</strong> is
                  approved! Click <strong>Start Trip</strong> below when you are
                  ready to depart.
                </>
              ) : (
                <>
                  Your trip request for vehicle{' '}
                  <strong>{activeTrip.plate}</strong> to{' '}
                  <strong>{activeTrip.destination}</strong> is waiting for
                  manager approval.
                </>
              )}
            </div>
          ) : availableVehicles.length === 0 ? (
            <div className="mt-3 rounded bg-white/10 p-4 text-sm text-blue-200">
              No vehicles are available right now. Please wait until another
              vehicle is returned.
            </div>
          ) : (
            <form
              action={createTripRequestAction}
              className="mt-3 grid gap-3 rounded bg-white/10 p-4 md:grid-cols-4"
            >
              <select
                name="vehicleId"
                required
                className="rounded p-2 text-black"
              >
                <option value="">Select available vehicle</option>
                {availableVehicles.map((availableVehicle) => (
                  <option
                    key={availableVehicle.id}
                    value={availableVehicle.id}
                  >
                    {availableVehicle.plate} · {availableVehicle.type} · Fuel{' '}
                    {availableVehicle.fuel}%
                  </option>
                ))}
              </select>

              <input
                name="destination"
                required
                placeholder="Destination"
                className="rounded p-2 text-black"
              />

              <input
                name="purpose"
                required
                placeholder="Purpose"
                className="rounded p-2 text-black"
              />

              <button className="rounded bg-gce p-2 font-semibold">
                Send request
              </button>
            </form>
          )}
        </section>

        <section className="mt-6">
          <h2 className="text-lg font-semibold">My requests</h2>

          {orders.length === 0 && (
            <p className="mt-2 text-blue-200">No requests yet.</p>
          )}

          <ul className="mt-3 space-y-3">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded bg-white/10 p-4"
              >
                <div>
                  <p className="font-semibold">
                    #{order.id} | {order.plate} | To: {order.destination}
                  </p>
                  <p className="text-sm text-blue-200">{order.purpose}</p>
                </div>

                <div className="flex items-center gap-2">
                  {order.status !== 'in_progress' && (
                    <span
                      className={`rounded px-2 py-1 text-sm capitalize ${STATUS_STYLES[order.status]}`}
                    >
                      {order.status}
                    </span>
                  )}

                  {order.status === 'approved' && (
                    <form action={startOrderAction.bind(null, order.id)}>
                      <button className="rounded bg-emerald-600 px-3 py-1 text-sm font-semibold hover:bg-emerald-700">
                        Start Trip
                      </button>
                    </form>
                  )}

                  {order.status === 'in_progress' && (
                    <form action={completeOrderAction.bind(null, order.id)}>
                      <button className="rounded bg-blue-600 px-3 py-1 text-sm font-semibold hover:bg-blue-700">
                        Mark as Completed
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
        </div>

  );
}
