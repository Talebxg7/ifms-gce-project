import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import {
  createSessionRecord,
  getSessionWithUser,
  deleteSession,
} from '@/lib/db';

const COOKIE_NAME = 'gce_session';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 8;

export function requireRole(role) {
  const user = getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  if (user.role !== role) {
    redirect(user.role === 'manager' ? '/manager' : '/driver');
  }

  return user;
}

export function createSession(userId) {
  const sessionId = randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_DURATION_MS;

  createSessionRecord(sessionId, userId, expiresAt);

  cookies().set(COOKIE_NAME, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    expires: new Date(expiresAt),
  });
}

export function getCurrentUser() {
  const sessionId = cookies().get(COOKIE_NAME)?.value;

  if (!sessionId) {
    return null;
  }

  const session = getSessionWithUser(sessionId);

  if (!session) {
    return null;
  }

  if (session.expires_at < Date.now()) {
    deleteSession(sessionId);
    return null;
  }

  return session;
}

export function destroySession() {
  const sessionId = cookies().get(COOKIE_NAME)?.value;

  if (sessionId) {
    deleteSession(sessionId);
  }

  cookies().delete(COOKIE_NAME);
}
