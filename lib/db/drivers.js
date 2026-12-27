import db from './connection';
import { hashPassword } from '../password';

export function getAllDrivers() {
  return db.prepare('SELECT id, name FROM drivers ORDER BY name ASC').all();
}

export function getDriversWithStats() {
  return db
    .prepare(
      `SELECT
         drivers.*,
         vehicles.plate,
         vehicles.type AS vehicle_type,
         vehicles.status AS vehicle_status,
         vehicles.speed AS vehicle_speed,
         vehicles.fuel AS vehicle_fuel,
         (
           SELECT COUNT(*)
           FROM trips
           WHERE trips.driver_id = drivers.id AND trips.status = 'completed'
         ) AS completed_trips,
         (
           SELECT COALESCE(SUM(trips.distance_km), 0)
           FROM trips
           WHERE trips.driver_id = drivers.id AND trips.status = 'completed'
         ) AS total_distance_km
       FROM drivers
       LEFT JOIN vehicles ON vehicles.driver_id = drivers.id
       ORDER BY drivers.name ASC`
    )
    .all();
}

export function getDriverReportData(driverId) {
  const driver = db
    .prepare(
      `SELECT
         drivers.*,
         vehicles.id AS vehicle_id,
         vehicles.plate,
         vehicles.type AS vehicle_type,
         vehicles.status AS vehicle_status,
         vehicles.speed AS vehicle_speed,
         vehicles.fuel AS vehicle_fuel
       FROM drivers
       LEFT JOIN vehicles ON vehicles.driver_id = drivers.id
       WHERE drivers.id = ?`
    )
    .get(driverId);

  if (!driver) {
    return null;
  }

  const trips = db
    .prepare(
      `SELECT trips.*, vehicles.plate
       FROM trips
       JOIN vehicles ON vehicles.id = trips.vehicle_id
       WHERE trips.driver_id = ? AND trips.status = 'completed'
       ORDER BY trips.ended_at DESC, trips.id DESC`
    )
    .all(driverId)

    .map((tripItem) => ({
      ...tripItem,
      hasTrail: Boolean(
        (tripItem.first_location_id && tripItem.last_location_id) ||
        tripItem.route_points
      ),
    }));

  const alerts = db
    .prepare(
      `SELECT alerts.*
       FROM alerts
       WHERE alerts.driver_id = ?
       ORDER BY alerts.id DESC`
    )
    .all(driverId);

  const idleAlerts = alerts.filter(
    (alertItem) => alertItem.type === 'idle_too_long'
  );

  return { driver, trips, alerts, idleAlerts };
}

export function createDriver(
  name,
  phone,
  username,
  password,
  clerkUserId = null
) {
  const existingUser = db
    .prepare('SELECT id FROM users WHERE username = ?')
    .get(username);

  if (existingUser) {
    return;
  }

  const insertResult = db
    .prepare('INSERT INTO drivers (name, phone) VALUES (?, ?)')
    .run(name, phone);

  const newDriverId = insertResult.lastInsertRowid;

  db.prepare(
    'INSERT INTO users (username, password, role, driver_id, clerk_user_id) VALUES (?, ?, ?, ?, ?)'
  ).run(username, hashPassword(password), 'driver', newDriverId, clerkUserId);
}
