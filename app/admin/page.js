import { clerkClient } from '@clerk/nextjs/server';
import { requireRole } from '@/lib/auth';
import { ALL_MANAGER_PERMISSIONS } from '@/lib/db/connection';
import { getAllManagers, getAccessRoles, deleteManager } from '@/lib/db/users';
import Sidebar from '@/components/Sidebar';
import AdminClient from '@/components/AdminClient';

function parsePermissionsJson(rawPermissions, fallbackPermissions) {
  if (!rawPermissions) {
    return fallbackPermissions;
  }
  try {
    return JSON.parse(rawPermissions);
  } catch (error) {
    return fallbackPermissions;
  }
}

export default async function AdminPage() {
  const user = await requireRole('admin');
   let rawManagers = getAllManagers();

  try {
    const client = await clerkClient();
    const clerkUsersResponse = await client.users.getUserList({ limit: 100 });
    const existingClerkIds = new Set(
      clerkUsersResponse.data.map((clerkUser) => clerkUser.id)
    );

    let removedAny = false;
    for (const managerItem of rawManagers) {
      if (
        managerItem.clerk_user_id &&
        !existingClerkIds.has(managerItem.clerk_user_id)
      ) {
        deleteManager(managerItem.id);
        removedAny = true;
      }
    }

    if (removedAny) {
      rawManagers = getAllManagers();
    }
  } catch (error) {

  }
  const rawAccessRoles = getAccessRoles();

  const accessRoles = rawAccessRoles.map((roleItem) => ({
    ...roleItem,
    permissions: parsePermissionsJson(roleItem.permissions, []),
  }));

  const managers = rawManagers.map((managerItem) => ({
    ...managerItem,
    permissions: parsePermissionsJson(
      managerItem.permissions,
      ALL_MANAGER_PERMISSIONS
    ),
  }));

  return (
    <div className="flex min-h-screen bg-gce-dark text-white">
      <Sidebar user={user} />

      <main className="flex-1 p-8">
        <AdminClient managers={managers} accessRoles={accessRoles} />
      </main>
    </div>
  );
}
