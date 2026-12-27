import db from './connection';
import { checkAndRaiseVehicleAlerts } from './alerts';
import { isOutsideGeofence } from '../geofence';

export function getVehicles() {
  return db
    .prepare(
      `SELECT
         vehicles.*,
         drivers.name AS driver_name,
         (
           SELECT movement_orders.destination
           FROM movement_orders
           WHERE movement_orders.vehicle_id = vehicles.id
             AND movement_orders.status IN ('approved', 'in_progress')
           ORDER BY movement_orders.id DESC
           LIMIT 1
         ) AS trip_destination,
         (
           SELECT movement_orders.purpose
           FROM movement_orders
           WHERE movement_orders.vehicle_id = vehicles.id
             AND movement_orders.status IN ('approved', 'in_progress')
           ORDER BY movement_orders.id DESC
           LIMIT 1
         ) AS trip_purpose
       FROM vehicles
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id`
    )
    .all();
}

export function getVehicleByDriverId(driverId) {
  return db
    .prepare('SELECT * FROM vehicles WHERE driver_id = ?')
    .get(driverId);
}

export function getVehiclesWithStats() {
  return db
    .prepare(
      `SELECT
         vehicles.*,
         drivers.name AS driver_name,
         (
           SELECT COUNT(*)
           FROM trips
           WHERE trips.vehicle_id = vehicles.id AND trips.status = 'completed'
         ) AS completed_trips,
         (
           SELECT COALESCE(SUM(trips.distance_km), 0)
           FROM trips
           WHERE trips.vehicle_id = vehicles.id AND trips.status = 'completed'
         ) AS total_distance_km,
         (
           SELECT COUNT(*)
           FROM alerts
           WHERE alerts.vehicle_id = vehicles.id AND alerts.status = 'active'
         ) AS active_alerts
       FROM vehicles
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       ORDER BY vehicles.plate ASC`
    )
    .all();
}

export function recordVehicleLocation(vehicleId, lat, lng) {
  const insertResult = db
    .prepare(
      'INSERT INTO vehicle_locations (vehicle_id, lat, lng) VALUES (?, ?, ?)'
    )
    .run(vehicleId, lat, lng);

  return Number(insertResult.lastInsertRowid);
}

export function getLatestVehicleLocationId(vehicleId) {
  const latestRow = db
    .prepare(
      'SELECT MAX(id) AS latest_id FROM vehicle_locations WHERE vehicle_id = ?'
    )
    .get(vehicleId);

  return latestRow?.latest_id ? Number(latestRow.latest_id) : null;
}

export function getVehicleTrailRange(
  vehicleId,
  firstLocationId,
  lastLocationId = null
) {
  if (!firstLocationId) {
    return [];
  }

  if (lastLocationId) {
    return db
      .prepare(
        `SELECT lat, lng
         FROM vehicle_locations
         WHERE vehicle_id = ? AND id BETWEEN ? AND ?
         ORDER BY id ASC`
      )
      .all(vehicleId, firstLocationId, lastLocationId);
  }

  return db
    .prepare(
      `SELECT lat, lng
       FROM vehicle_locations
       WHERE vehicle_id = ? AND id >= ?
       ORDER BY id ASC`
    )
    .all(vehicleId, firstLocationId);
}

export function getActiveTripVehicles() {
  const activeVehicles = db
    .prepare(
      `SELECT
         vehicles.*,
         drivers.name AS driver_name,
         movement_orders.destination AS trip_destination,
         movement_orders.purpose AS trip_purpose,
         movement_orders.first_location_id
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       WHERE movement_orders.status = 'in_progress'
       ORDER BY movement_orders.id DESC`
    )
    .all();

  return activeVehicles.map((vehicleItem) => ({
    ...vehicleItem,
    routePoints: getVehicleTrailRange(
      vehicleItem.id,
      vehicleItem.first_location_id
    ).map((point) => [point.lat, point.lng]),
  }));
}

export function getAvailableVehicles() {
  return db
    .prepare(
      `SELECT vehicles.*
       FROM vehicles
       WHERE vehicles.id NOT IN (
         SELECT movement_orders.vehicle_id
         FROM movement_orders
         WHERE movement_orders.status IN ('pending', 'approved', 'in_progress')
       )
       ORDER BY vehicles.plate ASC`
    )
    .all();
}

export function isVehicleAvailable(vehicleId) {
  const busyCount = db
    .prepare(
      `SELECT COUNT(*) AS total
       FROM movement_orders
       WHERE vehicle_id = ? AND status IN ('pending', 'approved', 'in_progress')`
    )
    .get(vehicleId).total;

  return busyCount === 0;
}

export function plateExists(plate) {
  const existing = db
    .prepare('SELECT id FROM vehicles WHERE LOWER(plate) = LOWER(?)')
    .get(plate);
  return Boolean(existing);
}

export function createVehicle(plate, type, fuel) {
  const existingVehicle = db
    .prepare('SELECT id FROM vehicles WHERE plate = ?')
    .get(plate);

  if (existingVehicle) {
    return;
  }

  db.prepare(
    `INSERT INTO vehicles (plate, type, driver_id, lat, lng, speed, fuel, status)
     VALUES (?, ?, NULL, 31.9539, 35.9106, 0, ?, 'idle')`
  ).run(plate, type, fuel);
}

let simulationTicks = 0;

export function moveActiveVehicles() {
  simulationTicks += 1;
  const shouldDropFuel = simulationTicks % 5 === 0;

  const activeVehicles = db
    .prepare(
      `SELECT vehicles.id, vehicles.plate, vehicles.driver_id, vehicles.lat, vehicles.lng, vehicles.speed, vehicles.fuel, vehicles.status
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       WHERE movement_orders.status = 'in_progress'`
    )
    .all();

  const updateVehicle = db.prepare(
    'UPDATE vehicles SET lat = ?, lng = ?, speed = ?, fuel = ?, status = ? WHERE id = ?'
  );

  activeVehicles.forEach((vehicle) => {
    let newLat = vehicle.lat;
    let newLng = vehicle.lng;
    let newSpeed = vehicle.speed;
    let newFuel = vehicle.fuel;
    let newStatus = vehicle.status;

    if (vehicle.status === 'idle') {
      if (Math.random() < 0.35) {
        newStatus = 'moving';
        newSpeed = 50;
      }
    } else if (Math.random() < 0.1) {
      newStatus = 'idle';
      newSpeed = 0;
    } else {
      newLat = vehicle.lat + (Math.random() - 0.5) * 0.008;
      newLng = vehicle.lng + (Math.random() - 0.5) * 0.008;
      newSpeed = Math.max(
        30,
        Math.min(120, vehicle.speed + Math.round((Math.random() - 0.5) * 16))
      );

      if (shouldDropFuel) {
        newFuel = vehicle.fuel <= 10 ? 100 : vehicle.fuel - 1;
      }

      if (newSpeed > 105 || newFuel <= 20 || isOutsideGeofence(newLat , newLng)) {
        newStatus = 'alert';
        checkAndRaiseVehicleAlerts(
          vehicle.id,
          vehicle.plate,
          vehicle.driver_id,
          newSpeed,
          newFuel,
          newLat,
          newLng
        );
      } else {
        newStatus = 'moving';
      }
    }

    updateVehicle.run(newLat, newLng, newSpeed, newFuel, newStatus, vehicle.id);

      if (newLat !== vehicle.lat || newLng !== vehicle.lng) {
      recordVehicleLocation(vehicle.id, newLat, newLng);
    }

  });
}

export function updateVehicleTelemetry(vehicleId, lat, lng, speed, fuel) {
  const existingVehicle = db
    .prepare('SELECT * FROM vehicles WHERE id = ?')
    .get(vehicleId);

  if (!existingVehicle) {
    return null;
  }

  let nextStatus = 'idle';
  if (speed > 105 || fuel <= 20 || isOutsideGeofence(lat, lng)) {
    nextStatus = 'alert';
  } else if (speed > 0) {
    nextStatus = 'moving';
  }

  db.prepare(
    'UPDATE vehicles SET lat = ?, lng = ?, speed = ?, fuel = ?, status = ? WHERE id = ?'
  ).run(lat, lng, speed, fuel, nextStatus, vehicleId);

  const activeTrip = db
    .prepare(
      "SELECT id FROM movement_orders WHERE vehicle_id = ? AND status = 'in_progress' LIMIT 1"
    )
    .get(vehicleId);

  if (activeTrip) {
    recordVehicleLocation(vehicleId, lat, lng);
  }

  checkAndRaiseVehicleAlerts(
    vehicleId,
    existingVehicle.plate,
    existingVehicle.driver_id,
    speed,
    fuel,
    lat,
    lng
  );

  return db.prepare('SELECT * FROM vehicles WHERE id = ?').get(vehicleId);
}
