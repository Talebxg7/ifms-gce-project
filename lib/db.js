import Database from 'better-sqlite3';
import { hashPassword } from './password';

const db = new Database('fleet.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    driver_id INTEGER REFERENCES drivers(id)
  );

`);

try {
  db.exec('ALTER TABLE users ADD COLUMN clerk_user_id TEXT');
} catch (error) {

}

try {
  db.exec('ALTER TABLE users ADD COLUMN permissions TEXT');
} catch (error) {

}

export const ALL_MANAGER_PERMISSIONS = [
  'dashboard',
  'vehicles',
  'drivers',
  'orders',
  'trips',
  'reports',
];
db.exec(`
  CREATE TABLE IF NOT EXISTS access_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    permissions TEXT NOT NULL
  );
`);

try {
  db.exec('ALTER TABLE users ADD COLUMN access_role_id INTEGER REFERENCES access_roles(id)');
} catch (error) {

}

db.exec(`
  CREATE TABLE IF NOT EXISTS drivers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT
  );

  CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plate TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    driver_id INTEGER REFERENCES drivers(id),
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    speed INTEGER NOT NULL,
    fuel INTEGER NOT NULL,
    status TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS movement_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_id INTEGER REFERENCES vehicles(id),
    destination TEXT NOT NULL,
    purpose TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

try {
  db.exec('ALTER TABLE movement_orders ADD COLUMN driver_id INTEGER REFERENCES drivers(id)');
} catch (error) {

}

try {
  db.exec('ALTER TABLE movement_orders ADD COLUMN started_at TEXT');
} catch (error) {

}

db.exec(`
  UPDATE movement_orders
  SET driver_id = (
    SELECT vehicles.driver_id
    FROM vehicles
    WHERE vehicles.id = movement_orders.vehicle_id
  )
  WHERE driver_id IS NULL
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),
    type TEXT NOT NULL,
    severity TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    vehicle_id INTEGER REFERENCES vehicles(id),
    driver_id INTEGER REFERENCES drivers(id),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS trips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    driver_id INTEGER NOT NULL REFERENCES drivers(id),
    vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    purpose TEXT NOT NULL,
    distance_km INTEGER NOT NULL,
    started_at TEXT NOT NULL,
    ended_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'completed'
  );
`);

const total = db.prepare('SELECT COUNT(*) AS total FROM vehicles').get().total;

if (total === 0) {
  const insertDriver = db.prepare(
    'INSERT INTO drivers (name, phone) VALUES (?, ?)'
  );
  const insertVehicle = db.prepare(
    `INSERT INTO vehicles (plate, type, driver_id, lat, lng, speed, fuel, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const drivers = [
    ['Ahmad Khalil', '0791111111'],
    ['Omar Haddad', '0792222222'],
    ['Khaled Nasser', '0793333333'],
    ['Yousef Mansour', '0794444444'],
    ['Sami Obeidat', '0795555555'],
    ['Hani Zoubi', '0796666666'],
    ['Faris Daoud', '0797777777'],
    ['Tariq Salem', '0798888888'],
  ];
  drivers.forEach((d) => insertDriver.run(...d));

  const vehicles = [
    ['12-34567', 'Pickup', 1, 31.9525, 35.865, 54, 72, 'moving'],
    ['15-23456', 'Van', 2, 31.9627, 35.9068, 0, 45, 'idle'],
    ['18-98765', 'Truck', 3, 31.7226, 35.9932, 82, 31, 'moving'],
    ['20-11223', 'Sedan', 4, 31.9515, 35.9239, 0, 88, 'idle'],
    ['21-44556', 'Pickup', 5, 32.027, 35.856, 67, 60, 'moving'],
    ['22-77889', 'Truck', 6, 32.0728, 36.088, 110, 18, 'alert'],
    ['23-99001', 'Van', 7, 31.993, 35.833, 41, 55, 'moving'],
    ['24-55667', 'Sedan', 8, 31.9, 35.93, 0, 12, 'alert'],
  ];
  vehicles.forEach((v) => insertVehicle.run(...v));
}

const totalUsers = db.prepare('SELECT COUNT(*) AS total FROM users').get().total;

if (totalUsers === 0) {
  const insertUser = db.prepare(
    'INSERT INTO users (username, password, role, driver_id) VALUES (?, ?, ?, ?)'
  );

  insertUser.run('manager', hashPassword('demo1234'), 'manager', null);

  const allDrivers = db.prepare('SELECT id, name FROM drivers').all();
  allDrivers.forEach((driver) => {
    const username = driver.name.split(' ')[0].toLowerCase();
    insertUser.run(username, hashPassword('demo1234'), 'driver', driver.id);
  });
}

const totalAlerts = db.prepare('SELECT COUNT(*) AS total FROM alerts').get().total;

if (totalAlerts === 0) {
  const insertAlert = db.prepare(
    `INSERT INTO alerts (vehicle_id, type, severity, message, status)
     VALUES (?, ?, ?, ?, 'active')`
  );

  const seedAlerts = [
    [6, 'speeding', 'high', 'Speeding · 110 km/h on Zarqa Highway'],
    [8, 'low_fuel', 'high', 'Low fuel · 12% remaining'],
    [2, 'idle_too_long', 'medium', 'Idle too long · 45 min at Abdali'],
    [3, 'geofence_exit', 'high', 'Geofence exit · Airport Road zone'],
  ];

  seedAlerts.forEach((alertRow) => insertAlert.run(...alertRow));
}

 const totalActivity = db.prepare('SELECT COUNT(*) AS total FROM activity_log').get().total;

if (totalActivity === 0) {
  const insertActivity = db.prepare(
    `INSERT INTO activity_log (type, message, vehicle_id, driver_id)
     VALUES (?, ?, ?, ?)`
  );
  const seedActivities = [
    ['trip_started', 'Trip started · 12-34567 to Zarqa', 1, 1],
    ['order_approved', 'Order approved · Khaled Nasser', 3, 3],
    ['alert_raised', 'Alert raised · Speeding on 22-77889', 6, 6],
    ['trip_completed', 'Trip completed · Yousef Mansour, Downtown', 4, 4],
    ['order_rejected', 'Order rejected · Omar Haddad', 2, 2],
  ];
  seedActivities.forEach((activityRow) => insertActivity.run(...activityRow));
}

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

export function getOrders() {
  return db
    .prepare(
      `SELECT movement_orders.*, vehicles.plate, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       ORDER BY movement_orders.id DESC`
    )
    .all();
}

export function createOrder(vehicleId, driverId, destination, purpose) {
  db.prepare(
    'INSERT INTO movement_orders (vehicle_id, driver_Id, destination, purpose) VALUES (?, ?, ?, ?)'
  ).run(vehicleId, driverId, destination, purpose);

  db.prepare('UPDATE vehicles SET driver_id = NULL WHERE driver_id = ?').run(driverId);

   db.prepare('UPDATE vehicles SET driver_id = ? WHERE id = ?').run(
    driverId,
    vehicleId
  );

}

export function updateOrderStatus(orderId, status) {

  db.prepare('UPDATE movement_orders SET status = ? WHERE id = ?').run(
    status,
    orderId
  );

  const orderInfo = db
    .prepare(
      `SELECT movement_orders.vehicle_id, movement_orders.destination, vehicles.driver_id, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       WHERE movement_orders.id = ?`
    )
    .get(orderId);

  if (orderInfo) {

    if (status === 'rejected') {
      db.prepare('UPDATE vehicles SET driver_id = NULL WHERE id = ?').run(
        orderInfo.vehicle_id
      );
    }

    const activityType = status === 'approved' ? 'order_approved' : 'order_rejected';
    const activityMessage =
      status === 'approved'
        ? `Order approved · ${orderInfo.driver_name} to ${orderInfo.destination}`
        : `Order rejected · ${orderInfo.driver_name}`;

    db.prepare(
      `INSERT INTO activity_log (type, message, vehicle_id, driver_id)
       VALUES (?, ?, ?, ?)`
    ).run(activityType, activityMessage, orderInfo.vehicle_id, orderInfo.driver_id);
  }
}

export function getVehicleByDriverId(driverId) {
  return db.prepare('SELECT * FROM vehicles WHERE driver_id = ?').get(driverId);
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

  const checkExistingAlert = db.prepare(
    "SELECT id FROM alerts WHERE vehicle_id = ? AND type = ? AND status = 'active'"
  );

  const insertAlert = db.prepare(
    "INSERT INTO alerts (vehicle_id, type, severity, message, status) VALUES (?, ?, ?, ?, 'active')"
  );

  const insertActivity = db.prepare(
    'INSERT INTO activity_log (type, message, vehicle_id, driver_id) VALUES (?, ?, ?, ?)'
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
    } else {

      if (Math.random() < 0.1) {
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

        if (newSpeed > 105) {
          newStatus = 'alert';
          if (!checkExistingAlert.get(vehicle.id, 'speeding')) {
            const alertMessage = `Speeding · ${newSpeed} km/h`;
            insertAlert.run(vehicle.id, 'speeding', 'high', alertMessage);
            insertActivity.run(
              'alert_raised',
              `Alert raised · Speeding on ${vehicle.plate}`,
              vehicle.id,
              vehicle.driver_id
            );
          }
        }

        else if (newFuel <= 20) {
          newStatus = 'alert';
          if (!checkExistingAlert.get(vehicle.id, 'low_fuel')) {
            const alertMessage = `Low fuel · ${newFuel}% remaining`;
            insertAlert.run(vehicle.id, 'low_fuel', 'high', alertMessage);
            insertActivity.run(
              'alert_raised',
              `Alert raised · Low fuel on ${vehicle.plate}`,
              vehicle.id,
              vehicle.driver_id
            );
          }
        } else {
          newStatus = 'moving';
        }
      }
    }

    updateVehicle.run(newLat, newLng, newSpeed, newFuel, newStatus, vehicle.id);
  });
}

export function getPendingOrdersCount() {
  return db
    .prepare("SELECT COUNT(*) AS total FROM movement_orders WHERE status = 'pending'")
    .get().total;
}

export function getPendingOrders(limit = 5) {
  return db
    .prepare(
      `SELECT movement_orders.*, vehicles.plate, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       WHERE movement_orders.status IN ('pending', 'approved')
       ORDER BY movement_orders.id DESC
       LIMIT ?`
    )
    .all(limit);
}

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
  db.prepare("UPDATE alerts SET status = 'acknowledged' WHERE id = ?").run(alertId);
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

export function getAllDrivers() {
  return db.prepare('SELECT id, name FROM drivers ORDER BY name ASC').all();
}

export function startOrder(orderId, driverId) {
  const orderInfo = db
    .prepare(
      `SELECT movement_orders.*, vehicles.plate, vehicles.driver_id, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       WHERE movement_orders.id = ? AND movement_orders.status = 'approved' AND vehicles.driver_id = ?`
    )
    .get(orderId, driverId);

  if (!orderInfo) {
    return;
  }

  db.prepare(
    "UPDATE movement_orders SET status = 'in_progress', started_at = CURRENT_TIMESTAMP WHERE id = ?"
  ).run(orderId);

  db.prepare(
    `UPDATE vehicles
     SET status = CASE WHEN fuel <= 20 THEN 'alert' ELSE 'moving' END,
         speed = CASE WHEN speed = 0 THEN 20   ELSE speed END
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
}

export function completeOrder(orderId, driverId) {
  const orderInfo = db
    .prepare(
      `SELECT movement_orders.*, vehicles.driver_id, drivers.name AS driver_name
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       WHERE movement_orders.id = ? AND movement_orders.status = 'in_progress' AND vehicles.driver_id = ?`
    )
    .get(orderId, driverId);

  if (!orderInfo) {
    return;
  }

  db.prepare("UPDATE movement_orders SET status = 'completed' WHERE id = ?").run(
    orderId
  );

  db.prepare("UPDATE vehicles SET status = 'idle', speed = 0, driver_id = NULL WHERE id = ?").run(
    orderInfo.vehicle_id
  );

  const randomDistance = Math.floor(Math.random() * 45) + 10;

  db.prepare(
    `INSERT INTO trips (driver_id, vehicle_id, origin, destination, purpose, distance_km, started_at, ended_at, status)
     VALUES (?, ?, 'Sweileh Depot', ?, ?, ?, ?, CURRENT_TIMESTAMP, 'completed')`
  ).run(
    orderInfo.driver_id,
    orderInfo.vehicle_id,
    orderInfo.destination,
    orderInfo.purpose,
    randomDistance,
    orderInfo.started_at || orderInfo.created_at
  );

  db.prepare(
    `INSERT INTO activity_log (type, message, vehicle_id, driver_id)
     VALUES ('trip_completed', ?, ?, ?)`
  ).run(
    `Trip completed · ${orderInfo.driver_name}, ${orderInfo.destination}`,
    orderInfo.vehicle_id,
    orderInfo.driver_id
  );
}

export function hasActiveTrip(driverId) {
  const totalActive = db
    .prepare(
      `SELECT COUNT(*) AS total
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       WHERE movement_orders.driver_id = ? AND movement_orders.status IN ('pending', 'approved', 'in_progress') `
    )
    .get(driverId).total;

  return totalActive > 0;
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
    .all(driverId);

  const alerts = driver.vehicle_id
    ? db
        .prepare(
          `SELECT alerts.*
           FROM alerts
           WHERE alerts.vehicle_id = ?
           ORDER BY alerts.id DESC`
        )
        .all(driver.vehicle_id)
    : [];

  const idleAlerts = alerts.filter(
    (alertItem) => alertItem.type === 'idle_too_long'
  );

  return { driver, trips, alerts, idleAlerts };
}

export function getActiveTripVehicles() {
  return db
    .prepare(
      `SELECT
         vehicles.*,
         drivers.name AS driver_name,
         movement_orders.destination AS trip_destination,
         movement_orders.purpose AS trip_purpose
       FROM movement_orders
       JOIN vehicles ON vehicles.id = movement_orders.vehicle_id
       LEFT JOIN drivers ON drivers.id = vehicles.driver_id
       WHERE movement_orders.status = 'in_progress'
       ORDER BY movement_orders.id DESC`
    )
    .all();
}

export function createDriver(name, phone, username, password, clerkUserId = null ) {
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

export function getUserByClerkId(clerkUserId) {
  return db
    .prepare(
      `SELECT
         users.id,
         users.username,
         users.role,
         users.driver_id,
         users.access_role_id,
         access_roles.name AS access_role_name,
         COALESCE(access_roles.permissions, users.permissions) AS permissions
       FROM users
       LEFT JOIN access_roles ON access_roles.id = users.access_role_id
       WHERE users.clerk_user_id = ?`
    )
    .get(clerkUserId);
}

export function linkExistingUserToClerk(clerkUserId, username) {
  if (!username) {
    return null;
  }

  const matchedUser = db
    .prepare(
      `SELECT id, username, role, driver_id
       FROM users
       WHERE LOWER(username) = LOWER(?) AND clerk_user_id IS NULL`
    )
    .get(username.trim());

  if (!matchedUser) {
    return null;
  }

  db.prepare('UPDATE users SET clerk_user_id = ? WHERE id = ?').run(
    clerkUserId,
    matchedUser.id
  );

  return getUserByClerkId(clerkUserId);
}

export function createClerkUserProfile(clerkUserId, displayName, role) {
  const existingUser = getUserByClerkId(clerkUserId);
  if (existingUser) {
    return existingUser;
  }

  let driverId = null;

  if (role === 'driver') {
    const driverResult = db
      .prepare('INSERT INTO drivers (name, phone) VALUES (?, ?)')
      .run(displayName, '');
    driverId = driverResult.lastInsertRowid;
  }

  const uniqueUsername = `${displayName.toLowerCase().replace(/\s+/g, '_')}_${clerkUserId.slice(-5)}`;

  db.prepare(
    'INSERT INTO users (username, password, role, driver_id, clerk_user_id) VALUES (?, ?, ?, ?, ?)'
  ).run(uniqueUsername, 'clerk_managed', role, driverId, clerkUserId);

  return getUserByClerkId(clerkUserId);
}

export function getAccessRoles() {
  return db
    .prepare('SELECT id, name, permissions FROM access_roles ORDER BY id ASC')
    .all();
}
 export function accessRoleExists(name) {
  const existing = db
    .prepare('SELECT id FROM access_roles WHERE LOWER(name) = LOWER(?)')
    .get(name);
  return Boolean(existing);
}

export function usernameExists(username) {
  const existing = db
    .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)')
    .get(username);
  return Boolean(existing);
}
export function createAccessRole(name, permissionsList) {
  const existingRole = db
    .prepare('SELECT id FROM access_roles WHERE LOWER(name) = LOWER(?)')
    .get(name);

  if (existingRole) {
    return;
  }

  db.prepare(
    'INSERT INTO access_roles (name, permissions) VALUES (?, ?)'
  ).run(name, JSON.stringify(permissionsList));
}

export function getAllManagers() {
  return db
    .prepare(
      `SELECT
         users.id,
         users.username,
         users.role,
         users.clerk_user_id,
         users.access_role_id,
         access_roles.name AS access_role_name,
         COALESCE(access_roles.permissions, users.permissions) AS permissions
       FROM users
       LEFT JOIN access_roles ON access_roles.id = users.access_role_id
       WHERE users.role = 'manager'
       ORDER BY users.id ASC`
    )
    .all();
}

export function createManager(username, password, accessRoleId, clerkUserId = null) {
  const existingUser = db
    .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)')
    .get(username);

  if (existingUser) {
    return;
  }

  db.prepare(
    `INSERT INTO users (username, password, role, driver_id, clerk_user_id, access_role_id)
     VALUES (?, ?, 'manager', NULL, ?, ?)`
  ).run(username, hashPassword(password), clerkUserId, accessRoleId);
}

export function updateManagerAccessRole(userId, accessRoleId) {
  db.prepare(
    "UPDATE users SET access_role_id = ? WHERE id = ? AND role = 'manager'"
  ).run(accessRoleId, userId);
}

export function getManagerById(userId) {
  return db
    .prepare("SELECT id, clerk_user_id FROM users WHERE id = ? AND role = 'manager'")
    .get(userId);
}

export function deleteManager(userId) {
  db.prepare("DELETE FROM users WHERE id = ? AND role = 'manager'").run(userId);
}

export function plateExists(plate) {
  const existing = db
    .prepare('SELECT id FROM vehicles WHERE LOWER(plate) = LOWER(?)')
    .get(plate);
  return Boolean(existing);
}
