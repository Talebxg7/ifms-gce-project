import Database from 'better-sqlite3';
import { hashPassword } from '../password';

const db = new Database('fleet.db');

export const ALL_MANAGER_PERMISSIONS = [
  'dashboard',
  'vehicles',
  'drivers',
  'orders',
  'trips',
  'reports',
];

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

db.exec(`
  CREATE TABLE IF NOT EXISTS access_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    permissions TEXT NOT NULL
  );
`);

try {
  db.exec(
    'ALTER TABLE users ADD COLUMN access_role_id INTEGER REFERENCES access_roles(id)'
  );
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
  db.exec(
    'ALTER TABLE movement_orders ADD COLUMN driver_id INTEGER REFERENCES drivers(id)'
  );
} catch (error) {

}

try {
  db.exec('ALTER TABLE movement_orders ADD COLUMN started_at TEXT');
} catch (error) {

}

try {
  db.exec(
    'ALTER TABLE movement_orders ADD COLUMN first_location_id INTEGER REFERENCES vehicle_locations(id)'
  );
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
    driver_id INTEGER REFERENCES drivers(id),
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
    status TEXT NOT NULL DEFAULT 'completed',
    route_points TEXT,
    first_location_id INTEGER REFERENCES vehicle_locations(id),
    last_location_id INTEGER REFERENCES vehicle_locations(id)
  );

  CREATE TABLE IF NOT EXISTS vehicle_locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_vehicle_locations_vehicle
    ON vehicle_locations (vehicle_id, id);
`);

try {
  db.exec('ALTER TABLE alerts ADD COLUMN driver_id INTEGER REFERENCES drivers(id)');
} catch (error) {

}

try {
  db.exec('ALTER TABLE trips ADD COLUMN route_points TEXT');
} catch (error) {

}

try {
  db.exec(
    'ALTER TABLE trips ADD COLUMN first_location_id INTEGER REFERENCES vehicle_locations(id)'
  );
} catch (error) {

}

try {
  db.exec(
    'ALTER TABLE trips ADD COLUMN last_location_id INTEGER REFERENCES vehicle_locations(id)'
  );
} catch (error) {

}

const totalVehicles = db
  .prepare('SELECT COUNT(*) AS total FROM vehicles')
  .get().total;

if (totalVehicles === 0) {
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
  drivers.forEach((driverRow) => insertDriver.run(...driverRow));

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
  vehicles.forEach((vehicleRow) => insertVehicle.run(...vehicleRow));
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

const totalAlerts = db
  .prepare('SELECT COUNT(*) AS total FROM alerts')
  .get().total;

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

const totalActivity = db
  .prepare('SELECT COUNT(*) AS total FROM activity_log')
  .get().total;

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

export default db;
