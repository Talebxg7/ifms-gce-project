import db from './connection';

export function getActiveAlerts(limit = 5) {
  return db
    .prepare(
      `SELECT alerts.*, vehicles.plate, drivers.name AS driver_name
       FROM alerts
       JOIN vehicles ON vehicles.id = alerts.vehicle_id
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       WHERE alerts.status = 'active'
       ORDER BY alerts.id DESC
       LIMIT ?`
    )
    .all(limit);
}

export function acknowledgeAlert(alertId) {
  db.prepare("UPDATE alerts SET status = 'acknowledged' WHERE id = ?").run(
    alertId
  );
}

export function getRecentActivity(limit = 5) {
  return db
    .prepare(
      `SELECT activity_log.*
       FROM activity_log
       ORDER BY activity_log.id DESC
       LIMIT ?`
    )
    .all(limit);
}

export function checkAndRaiseVehicleAlerts(
  vehicleId,
  plate,
  driverId,
  speed,
  fuel
) {
  const checkExistingAlert = db.prepare(
    "SELECT id FROM alerts WHERE vehicle_id = ? AND type = ? AND status = 'active'"
  );
  const insertAlert = db.prepare(
    "INSERT INTO alerts (vehicle_id, type, severity, message, status) VALUES (?, ?, ?, ?, 'active')"
  );
  const insertActivity = db.prepare(
    'INSERT INTO activity_log (type, message, vehicle_id, driver_id) VALUES (?, ?, ?, ?)'
  );

  if (speed > 105 && !checkExistingAlert.get(vehicleId, 'speeding')) {
    insertAlert.run(
      vehicleId,
      'speeding',
      'high',
      `Speeding · ${speed} km/h on ${plate}`
    );
    insertActivity.run(
      'alert_raised',
      `Alert raised · Speeding on ${plate}`,
      vehicleId,
      driverId || null
    );
  }

  if (fuel <= 20 && !checkExistingAlert.get(vehicleId, 'low_fuel')) {
    insertAlert.run(
      vehicleId,
      'low_fuel',
      'high',
      `Low fuel · ${fuel}% remaining on ${plate}`
    );
    insertActivity.run(
      'alert_raised',
      `Alert raised · Low fuel on ${plate}`,
      vehicleId,
      driverId || null
    );
  }
}
