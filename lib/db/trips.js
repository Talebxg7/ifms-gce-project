import db from './connection';
import { getVehicleTrailRange } from './vehicles';

function parseLegacyRoutePoints(rawRoutePoints) {
  if (!rawRoutePoints) {
    return [];
  }
  try {
    const parsed = JSON.parse(rawRoutePoints);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function hasSavedTrail(tripRecord) {
  return Boolean(
    (tripRecord.first_location_id && tripRecord.last_location_id) ||
      tripRecord.route_points
  );
}

export function getCompletedTrips(limit = null) {
  const baseQuery = `
    SELECT trips.*, drivers.name AS driver_name, vehicles.plate
    FROM trips
    JOIN drivers ON drivers.id = trips.driver_id
    JOIN vehicles ON vehicles.id = trips.vehicle_id
    WHERE trips.status = 'completed'
    ORDER BY trips.ended_at DESC, trips.id DESC
  `;

  const rows = limit
    ? db.prepare(`${baseQuery} LIMIT ?`).all(limit)
    : db.prepare(baseQuery).all();

  return rows.map((tripItem) => ({
    ...tripItem,
    hasTrail: hasSavedTrail(tripItem),
  }));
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
  const tripRecord = db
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

  if (!tripRecord) {
    return null;
  }

  return {
    ...tripRecord,
    hasTrail: hasSavedTrail(tripRecord),
  };
}

export function getTripTrailById(tripId) {
  const tripRecord = db
    .prepare(
      `SELECT id, driver_id, vehicle_id, origin, destination, first_location_id, last_location_id, route_points
       FROM trips
       WHERE id = ?`
    )
    .get(tripId);

  if (!tripRecord) {
    return null;
  }

  let routePoints = [];
  if (tripRecord.first_location_id && tripRecord.last_location_id) {
    routePoints = getVehicleTrailRange(
      tripRecord.vehicle_id,
      tripRecord.first_location_id,
      tripRecord.last_location_id
    ).map((point) => [point.lat, point.lng]);
  } else if (tripRecord.route_points) {
    routePoints = parseLegacyRoutePoints(tripRecord.route_points);
  }

  return {
    tripId: tripRecord.id,
    driverId: tripRecord.driver_id,
    vehicleId: tripRecord.vehicle_id,
    origin: tripRecord.origin,
    destination: tripRecord.destination,
    routePoints,
  };
}
