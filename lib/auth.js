import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getUserByClerkId, linkExistingUserToClerk, createClerkUserProfile } from './db';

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
    const clerkRole =
      clerkUser.publicMetadata?.role === 'manager' ? 'manager' : 'driver';
    const displayName =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
      clerkUser.username ||
      'GCE User';
    localUser = createClerkUserProfile(clerkUser.id, displayName, clerkRole);
  }

  return {
    ...localUser,
    username: clerkUser.firstName || clerkUser.username || localUser.username,
  };
}

export async function requireRole(allowedRole) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/sign-in');
  }

  if (!user.role) {
    redirect('/');
  }

  if (user.role !== allowedRole) {
    redirect(user.role === 'manager' ? '/manager' : '/driver');
  }

  return user;
}
