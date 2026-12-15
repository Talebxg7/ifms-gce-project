'use server';
import { revalidatePath } from 'next/cache';
import { clerkClient } from '@clerk/nextjs/server';
import {
  createOrder,
  updateOrderStatus,
  moveActiveVehicles,
  completeOrder,
  acknowledgeAlert,
  hasActiveTrip,
  createDriver,
  createVehicle,
  isVehicleAvailable,
} from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function setOrderStatusAction(orderId, status) {
   const user = await getCurrentUser();

  if (!user || user.role !== 'manager') {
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

  if (!user || user.role !== 'manager') {
    return;
  }

  moveActiveVehicles();
  revalidatePath('/manager');
  revalidatePath('/manager/reports');

}

export async function acknowledgeAlertAction(alertId) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'manager') {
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

  if (!user || user.role !== 'manager') {
    return;
  }

  const name = formData.get('name').trim();
  const phone = formData.get('phone').trim();
  const username = formData.get('username').trim().toLowerCase();
  const password = formData.get('password');

  if (!name || !username || !password || !phone) {
    return;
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
    console.error('Failed to create Clerk user for driver:', error);
    return;
  }

  createDriver(name, phone, username, password, clerkUserId);
  revalidatePath('/manager/drivers');
  revalidatePath('/manager/vehicles');
}

export async function createVehicleAction(formData) {
  const user = await getCurrentUser();

  if (!user || user.role !== 'manager') {
    return;
  }

  const plate = formData.get('plate').trim();
  const type = formData.get('type').trim();
  const fuel = Number(formData.get('fuel')) || 100;

  if (!plate || !type) {
    return;
  }

  createVehicle(plate, type, fuel);
  revalidatePath('/manager/vehicles');
  revalidatePath('/driver');
}
