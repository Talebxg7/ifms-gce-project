import db from './connection';
import {
  recordVehicleLocation,
  getLatestVehicleLocationId,
  getVehicleTrailRange
} from './vehicles';
import { calculateRouteDistanceKm } from '../geofence';

export function getOrders() {
  return db
    .prepare(
      `SELECT movement_orders.*, vehicles.plate, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = movement_orders.driver_id
       ORDER BY movement_orders.id DESC`
    )
    .all();
}

export function getOrdersByDriverId(driverId) {
  return db
    .prepare(
      `SELECT movement_orders.*, vehicles.plate
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       WHERE movement_orders.driver_id = ?
       ORDER BY movement_orders.id DESC`
    )
    .all(driverId);
}

export function getPendingOrdersCount() {
  return db
    .prepare(
      "SELECT COUNT(*) AS total FROM movement_orders WHERE status = 'pending'"
    )
    .get().total;
}

export function getPendingOrders(limit = 5) {
  return db
    .prepare(
      `SELECT movement_orders.*, vehicles.plate, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = movement_orders.driver_id
       WHERE movement_orders.status IN ('pending', 'approved')
       ORDER BY movement_orders.id DESC
       LIMIT ?`
    )
    .all(limit);
}

export function hasActiveTrip(driverId) {
  const totalActive = db
    .prepare(
      `SELECT COUNT(*) AS total
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       WHERE movement_orders.driver_id = ?
         AND movement_orders.status IN ('pending', 'approved', 'in_progress')`
    )
    .get(driverId).total;

  return totalActive > 0;
}

export function createOrder(vehicleId, driverId, destination, purpose) {
  const runCreateOrder = db.transaction(() => {
  db.prepare(
    'INSERT INTO movement_orders (vehicle_id, driver_id, destination, purpose) VALUES (?, ?, ?, ?)'
  ).run(vehicleId, driverId, destination, purpose);

  db.prepare('UPDATE vehicles SET driver_id = NULL WHERE driver_id = ?').run(
    driverId
  );

  db.prepare('UPDATE vehicles SET driver_id = ? WHERE id = ?').run(
    driverId,
    vehicleId
  );
});

  runCreateOrder();
}

export function updateOrderStatus(orderId, status) {
  const runUpdateOrderStatus = db.transaction(() => {
  const result = db.prepare( "UPDATE movement_orders SET status = ? WHERE id = ? AND status = 'pending'").run(
    status,
    orderId

  );
  if (result.changes === 0) {
  return;
  }

  const orderInfo = db
    .prepare(
      `SELECT movement_orders.vehicle_id, movement_orders.destination, movement_orders.driver_id, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = movement_orders.driver_id
       WHERE movement_orders.id = ?`
    )
    .get(orderId);

  if (orderInfo) {
    if (status === 'rejected') {
      db.prepare('UPDATE vehicles SET driver_id = NULL WHERE id = ?').run(
        orderInfo.vehicle_id
      );
    }

    const activityType =
      status === 'approved' ? 'order_approved' : 'order_rejected';
    const activityMessage =
      status === 'approved'
        ? `Order approved · ${orderInfo.driver_name} to ${orderInfo.destination}`
        : `Order rejected · ${orderInfo.driver_name}`;

    db.prepare(
      `INSERT INTO activity_log (type, message, vehicle_id, driver_id)
       VALUES (?, ?, ?, ?)`
    ).run(
      activityType,
      activityMessage,
      orderInfo.vehicle_id,
      orderInfo.driver_id
    );
  }
});
  runUpdateOrderStatus();
}

export function startOrder(orderId, driverId) {
  const runStartOrder = db.transaction(()=> {
  const orderInfo = db
    .prepare(
      `SELECT movement_orders.*, vehicles.plate, vehicles.driver_id, vehicles.lat, vehicles.lng, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id =  movement_orders.driver_id
       WHERE movement_orders.id = ? AND movement_orders.status = 'approved' AND vehicles.driver_id = ?`
    )
    .get(orderId, driverId);

  if (!orderInfo) {
    return;
  }

  const firstLocationId = recordVehicleLocation(
    orderInfo.vehicle_id,
    orderInfo.lat,
    orderInfo.lng
  );

  db.prepare(
    "UPDATE movement_orders SET status = 'in_progress', started_at = CURRENT_TIMESTAMP, first_location_id = ? WHERE id = ?"
  ).run(firstLocationId, orderId);

  db.prepare(
    `UPDATE vehicles
     SET status = CASE WHEN fuel <= 20 THEN 'alert' ELSE 'moving' END,
         speed = CASE WHEN speed = 0 THEN 20 ELSE speed END
     WHERE id = ?`
  ).run(orderInfo.vehicle_id);

  db.prepare(
    `INSERT INTO activity_log (type, message, vehicle_id, driver_id)
     VALUES ('trip_started', ?, ?, ?)`
  ).run(
    `Trip started · ${orderInfo.plate} to ${orderInfo.destination}`,
    orderInfo.vehicle_id,
    orderInfo.driver_id
  );
});
  runStartOrder();
}

export function completeOrder(orderId, driverId) {
  const runCompletedOrder = db.transaction(()=> {
  const orderInfo = db
    .prepare(
      `SELECT movement_orders.*, vehicles.driver_id, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = movement_orders.driver_id
       WHERE movement_orders.id = ? AND movement_orders.status = 'in_progress' AND vehicles.driver_id = ?`
    )
    .get(orderId, driverId);

  if (!orderInfo) {
    return;
  }

  db.prepare("UPDATE movement_orders SET status = 'completed' WHERE id = ?").run(
    orderId
  );

  db.prepare(
    "UPDATE vehicles SET status = 'idle', speed = 0, driver_id = NULL WHERE id = ?"
  ).run(orderInfo.vehicle_id);

   const firstLocationId = orderInfo.first_location_id;
   const lastLocationId = getLatestVehicleLocationId(orderInfo.vehicle_id);
    const trailPoints =
      firstLocationId && lastLocationId
        ? getVehicleTrailRange(
            orderInfo.vehicle_id,
            firstLocationId,
            lastLocationId
          )
        : [];
    const measuredDistanceKm = Math.round(calculateRouteDistanceKm(trailPoints));
    const tripDistanceKm = Math.max(1, measuredDistanceKm);

    db.prepare(
      `INSERT INTO trips (driver_id, vehicle_id, origin, destination, purpose, distance_km, started_at, ended_at, status, first_location_id, last_location_id)
       VALUES (?, ?, 'Sweileh Depot', ?, ?, ?, ?, CURRENT_TIMESTAMP, 'completed', ?, ?)`
    ).run(
      orderInfo.driver_id,
      orderInfo.vehicle_id,
      orderInfo.destination,
      orderInfo.purpose,
      tripDistanceKm,
      orderInfo.started_at || orderInfo.created_at,
      firstLocationId,
      lastLocationId
    );

  db.prepare(
    `INSERT INTO activity_log (type, message, vehicle_id, driver_id)
     VALUES ('trip_completed', ?, ?, ?)`
  ).run(
    `Trip completed · ${orderInfo.driver_name}, ${orderInfo.destination}`,
    orderInfo.vehicle_id,
    orderInfo.driver_id
  );
});
runCompletedOrder();
}

export function deletePendingOrder(orderId) {
  const runDeletePendingOrder = db.transaction(() => {
  const existingOrder = db
    .prepare('SELECT id, vehicle_id, status FROM movement_orders WHERE id = ?')
    .get(orderId);

  if (!existingOrder) {
    return { status: 'not_found' };
  }

  if (existingOrder.status !== 'pending') {
    return { status: 'not_pending', currentStatus: existingOrder.status };
  }

  db.prepare('UPDATE vehicles SET driver_id = NULL WHERE id = ?').run(
    existingOrder.vehicle_id
  );
  db.prepare('DELETE FROM movement_orders WHERE id = ?').run(orderId);

  return { status: 'deleted' };
});
  return runDeletePendingOrder();
}
