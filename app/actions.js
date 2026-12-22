'use server';
import { revalidatePath } from 'next/cache';
import { clerkClient } from '@clerk/nextjs/server';
import { ALL_MANAGER_PERMISSIONS } from '@/lib/db/connection';
import {
  createOrder,
  updateOrderStatus,
  startOrder,
  completeOrder,
  hasActiveTrip,
} from '@/lib/db/orders';
import {
  moveActiveVehicles,
  createVehicle,
  isVehicleAvailable,
  plateExists,
} from '@/lib/db/vehicles';
import { createDriver } from '@/lib/db/drivers';
import { acknowledgeAlert } from '@/lib/db/alerts';
import {
  createManager,
  createAccessRole,
  accessRoleExists,
  usernameExists,
  updateManagerAccessRole,
  getManagerById,
  deleteManager,
} from '@/lib/db/users';
import { getCurrentUser, hasPermission } from '@/lib/auth';

export async function setOrderStatusAction(orderId, status) {
   const user = await getCurrentUser();

  if (!hasPermission(user, 'orders')) {
    return;
  }
  if (status !== 'approved' && status !== 'rejected') {
    return;
  }

  updateOrderStatus(orderId, status);
  revalidatePath('/manager/orders');
  revalidatePath('/manager')
  revalidatePath('/driver')
}

export async function createTripRequestAction(formData) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'driver') {
    return;
  }
  if(hasActiveTrip(user.driver_id)){
  return;
  }

  const vehicleId = Number(formData.get('vehicleId'));
  const destination = formData.get('destination').trim();
  const purpose = formData.get('purpose').trim();

  if (!vehicleId || !destination || !purpose) {
    return;
  }

  if (!isVehicleAvailable(vehicleId)){
    return;
  }

  createOrder(vehicleId,user.driver_id, destination, purpose);
  revalidatePath('/driver');
  revalidatePath('/manager/orders');
  revalidatePath('/manager');
  revalidatePath('/manager/vehicles');
  revalidatePath('/manager/drivers');
}

export async function simulateStepAction() {
  const user = await getCurrentUser();

  if (!hasPermission(user, 'dashboard')) {
    return;
  }

  moveActiveVehicles();
  revalidatePath('/manager');
  revalidatePath('/manager/reports');

}

export async function acknowledgeAlertAction(alertId) {
  const user = await getCurrentUser();

  if (!hasPermission(user, 'dashboard')) {
    return;
  }

  acknowledgeAlert(alertId);
  revalidatePath('/manager');
}

export async function completeOrderAction(orderId) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'driver') {
    return;
  }

  completeOrder(orderId, user.driver_id);
  revalidatePath('/manager');
  revalidatePath('/manager/orders');
  revalidatePath('/manager/trips');
  revalidatePath('/driver');
  revalidatePath('/manager/reports');
}

export async function createDriverAction(formData) {
  const user = await getCurrentUser();

  if (!hasPermission(user, 'drivers')) {
    return { error: 'You do not have permission to add drivers.' };
  }

  const name = formData.get('name').trim();
  const phone = formData.get('phone').trim();
  const username = formData.get('username').trim().toLowerCase();
  const password = formData.get('password');

  if (!name || !username || !password || !phone) {
    return { error: 'All fields are required.' };
  }

  if (!/^[0-9+\-\s]{7,}$/.test(phone)) {
    return { error: 'Please enter a valid phone number (at least 7 digits).' };
  }

  if (!/^[a-z0-9_-]{4,}$/.test(username)) {
    return {
      error: 'Username must be at least 4 characters (letters, numbers, _ or - only).',
    };
  }

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }

  if (usernameExists(username)) {
    return { error: `Username "${username}" is already taken.` };
  }

  let clerkUserId = null;

  try {
    const client = await clerkClient();
    const createdClerkUser = await client.users.createUser({
      username,
      password,
      firstName: name,
      skipPasswordChecks: true,
      publicMetadata: { role: 'driver' },
    });
    clerkUserId = createdClerkUser.id;
  } catch (error) {
    const clerkMessage =
      error?.errors?.[0]?.longMessage ||
      error?.errors?.[0]?.message ||
      'Clerk rejected this account. Try a different username or password.';
    return { error: clerkMessage };
  }

  createDriver(name, phone, username, password, clerkUserId);
  revalidatePath('/manager/drivers');
  revalidatePath('/manager/vehicles');
  return { ok: true };
}

export async function createVehicleAction(formData) {
  const user = await getCurrentUser();

  if (!hasPermission(user, 'vehicles')) {
    return { error: 'You do not have permission to add vehicles.' };
  }

  const plate = formData.get('plate').trim();
  const type = formData.get('type').trim();
  const rawFuel = Number(formData.get('fuel'));
  const fuel = Number.isNaN(rawFuel) ? 100 : rawFuel;

  if (!plate || !type) {
    return { error: 'Plate number and vehicle type are required.' };
  }

  if (fuel < 0 || fuel > 100) {
    return { error: 'Fuel must be between 0% and 100%.' };
  }

  if (plateExists(plate)) {
    return { error: `Vehicle plate "${plate}" is already registered.` };
  }

  createVehicle(plate, type, fuel);
  revalidatePath('/manager/vehicles');
  revalidatePath('/driver');
  return { ok: true };
}

export async function startOrderAction(orderId) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'driver') {
    return;
  }

  startOrder(orderId, user.driver_id);
  revalidatePath('/driver');
  revalidatePath('/manager');
  revalidatePath('/manager/orders');
  revalidatePath('/manager/vehicles');
  revalidatePath('/manager/drivers');
}

export async function createAccessRoleAction(formData) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'admin') {
    return { error: 'Only admins can create access roles.' };
  }

  const name = formData.get('name').trim();
   const validPermissions = formData
   .getAll('permissions')
   .filter((permissionKey) => ALL_MANAGER_PERMISSIONS.includes(permissionKey));

  if (name.length < 2) {
    return { error: 'Access role name must be at least 2 characters.' };
  }

  if (validPermissions.length === 0) {
    return { error: 'Please select at least one permission.' };
  }

  if (accessRoleExists(name)) {
    return { error: `Access role "${name}" already exists.` };
  }

  createAccessRole(name, validPermissions);
  revalidatePath('/admin');
  return { ok: true };
}

export async function createManagerAction(formData) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'admin') {
    return;
  }

  const name = formData.get('name').trim();
  const username = formData.get('username').trim().toLowerCase();
  const password = formData.get('password');
  const accessRoleId = Number(formData.get('accessRoleId'));

  if (!name || !username || !password || !accessRoleId) {
    return { error: 'All fields are required.' };
  }

    if (!/^[a-z0-9_-]{4,}$/.test(username)) {
    return {
      error: 'Username must be at least 4 characters (letters, numbers, _ or - only).',
    };
  }

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }

  if (usernameExists(username)) {
    return { error: `Username "${username}" is already taken.` };
  }

  let clerkUserId = null;

  try {
    const client = await clerkClient();
    const createdClerkUser = await client.users.createUser({
      username,
      password,
      firstName: name,
      skipPasswordChecks: true,
      publicMetadata: { role: 'manager' },
    });
    clerkUserId = createdClerkUser.id;
  } catch (error) {
   const clerkMessage =
      error?.errors?.[0]?.longMessage ||
      error?.errors?.[0]?.message ||
      'Clerk rejected this account. Try a different username or password.';
    return { error: clerkMessage };
  }

  createManager(username, password, accessRoleId, clerkUserId);
  revalidatePath('/admin');
  return { ok: true };
}

export async function updateManagerAccessRoleAction(formData) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'admin') {
    return;
  }

  const userId = Number(formData.get('userId'));
  const accessRoleId = Number(formData.get('accessRoleId'));

  if (!userId || !accessRoleId) {
    return;
  }

  updateManagerAccessRole(userId, accessRoleId);
  revalidatePath('/admin');
  revalidatePath('/manager', 'layout');
}

export async function deleteManagerAction(userId) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'admin') {
    return;
  }

  const managerRecord = getManagerById(Number(userId));
  if (!managerRecord) {
    return;
  }

  if (managerRecord.clerk_user_id) {
    try {
      const client = await clerkClient();
      await client.users.deleteUser(managerRecord.clerk_user_id);
    } catch (error) {

    }
  }

  deleteManager(managerRecord.id);
  revalidatePath('/admin');
}
