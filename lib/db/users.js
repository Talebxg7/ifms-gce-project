import db from './connection';
import { hashPassword } from '../password';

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

export function createManager(
  username,
  password,
  accessRoleId,
  clerkUserId = null
) {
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
    .prepare(
      "SELECT id, clerk_user_id FROM users WHERE id = ? AND role = 'manager'"
    )
    .get(userId);
}

export function deleteManager(userId) {
  db.prepare("DELETE FROM users WHERE id = ? AND role = 'manager'").run(userId);
}
