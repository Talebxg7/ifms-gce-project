import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { ALL_MANAGER_PERMISSIONS } from './db/connection';
import {
  getUserByClerkId,
  linkExistingUserToClerk,
  createClerkUserProfile,
} from './db/users';

function parsePermissions(rawPermissions) {
  if (!rawPermissions) {
    return ALL_MANAGER_PERMISSIONS;
  }

  try {
    return JSON.parse(rawPermissions);
  } catch (error) {
    return ALL_MANAGER_PERMISSIONS;
  }
}

export function hasPermission(user, permissionKey) {
  if (!user) {
    return false;
  }
  if (user.role === 'admin') {
    return true;
  }
  if (user.role !== 'manager') {
    return false;
  }
  return Array.isArray(user.permissions) && user.permissions.includes(permissionKey);

}

export async function getCurrentUser() {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    return null;
  }

  let localUser = getUserByClerkId(clerkUser.id);

  if (!localUser && clerkUser.username) {
    localUser = linkExistingUserToClerk(clerkUser.id, clerkUser.username);
  }

  if (!localUser) {
    const metadataRole = clerkUser.publicMetadata?.role;
    const clerkRole =
      metadataRole === 'admin'
        ? 'admin'
        : metadataRole === 'manager'
          ? 'manager'
          : 'driver';

    const displayName =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
      clerkUser.username ||
      'GCE User';

    localUser = createClerkUserProfile(clerkUser.id, displayName, clerkRole);
  }

  return {
    ...localUser,
    username: clerkUser.firstName || clerkUser.username || localUser.username,
    permissions:
      localUser.role === 'manager'
        ? parsePermissions(localUser.permissions)
        : localUser.role === 'admin'
          ? ALL_MANAGER_PERMISSIONS
          : [],
  };
}

export async function requireRole(allowedRole) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/sign-in');
  }

  if (user.role !== allowedRole) {
    if (user.role === 'admin') {
      redirect('/admin');
    }
    redirect(user.role === 'manager' ? '/manager' : '/driver');
  }

  return user;
}

const PERMISSION_ROUTES = {
  dashboard: '/manager',
  vehicles: '/manager/vehicles',
  drivers: '/manager/drivers',
  orders: '/manager/orders',
  trips: '/manager/trips',
  reports: '/manager/reports',
};

export async function requirePermission(permissionKey) {
  const user = await requireRole('manager');

  if (!hasPermission(user, permissionKey)) {
    const firstAllowedKey = user.permissions.find(
      (key) => PERMISSION_ROUTES[key]
    );
    if (firstAllowedKey && firstAllowedKey !== permissionKey) {
      redirect(PERMISSION_ROUTES[firstAllowedKey]);
    }
    redirect('/sign-in');
  }

  return user;
}
