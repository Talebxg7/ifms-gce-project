import db from './connection';

export function getCompletedTrips(limit = null) {
  const baseQuery = `
    SELECT trips.*, drivers.name AS driver_name, vehicles.plate
    FROM trips
    JOIN drivers ON drivers.id = trips.driver_id
    JOIN vehicles ON vehicles.id = trips.vehicle_id
    WHERE trips.status = 'completed'
    ORDER BY trips.ended_at DESC, trips.id DESC
  `;

  if (limit) {
    return db.prepare(`${baseQuery} LIMIT ?`).all(limit);
  }

  return db.prepare(baseQuery).all();
}

export function getTopDestinations() {
  return db
    .prepare(
      `SELECT
         destination,
         COUNT(*) AS trip_count,
         COALESCE(SUM(distance_km), 0) AS total_distance_km
       FROM trips
       WHERE status = 'completed'
       GROUP BY destination
       ORDER BY trip_count DESC, total_distance_km DESC`
    )
    .all();
}

export function getTripById(tripId) {
  return db
    .prepare(
      `SELECT
         trips.*,
         drivers.name AS driver_name,
         drivers.phone AS driver_phone,
         vehicles.plate,
         vehicles.type AS vehicle_type,
         vehicles.fuel AS vehicle_fuel
       FROM trips
       JOIN drivers ON drivers.id = trips.driver_id
       JOIN vehicles ON vehicles.id = trips.vehicle_id
       WHERE trips.id = ?`
    )
    .get(tripId);
}
