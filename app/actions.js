'use server';
 import { revalidatePath} from 'next/cache';
 import { redirect } from 'next/navigation';
 import { createOrder,
   updateOrderStatus,
   getUserByUsername,
   moveActiveVehicles,
   completeOrder,
   acknowledgeAlert,
   hasActiveTrip,
   createDriver,
   createVehicle,
   isVehicleAvailable
    } from '@/lib/db';
 import { createSession, destroySession, getCurrentUser } from '@/lib/auth';
 import { verifyPassword } from '@/lib/password';

export async function setOrderStatusAction(orderId, status) {
   const user = getCurrentUser();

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

export async function loginAction(formData) {
  const username = formData.get('username').trim().toLowerCase();
  const password = formData.get('password');

  const user = getUserByUsername(username);

  if (!user || !verifyPassword(password, user.password)) {
    redirect('/login?error=1');
  }

  createSession(user.id);
  redirect(user.role === 'manager' ? '/manager' : '/driver');
}

export async function logoutAction() {
  destroySession();
  redirect('/login');
}

export async function createTripRequestAction(formData) {
  const user = getCurrentUser();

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
  const user = getCurrentUser();

  if (!user || user.role !== 'manager') {
    return;
  }

  moveActiveVehicles();
  revalidatePath('/manager');
  revalidatePath('/manager/reports');

}

export async function acknowledgeAlertAction(alertId) {
  const user = getCurrentUser();

  if (!user || user.role !== 'manager') {
    return;
  }

  acknowledgeAlert(alertId);
  revalidatePath('/manager');
}

export async function completeOrderAction(orderId) {
  const user = getCurrentUser();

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
  const user = getCurrentUser();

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

  createDriver(name, phone, username, password);
  revalidatePath('/manager/drivers');
  revalidatePath('/manager/vehicles');
}

export async function createVehicleAction(formData) {
  const user = getCurrentUser();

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
