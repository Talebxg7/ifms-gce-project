import { requireRole } from '@/lib/auth';
import { getPendingOrdersCount } from '@/lib/db/orders';
import Sidebar from '@/components/Sidebar';
import AutoRefresh from '@/components/AutoRefresh';

export default async function ManagerLayout({ children }) {
  const user = await requireRole('manager');
  const pendingCount = getPendingOrdersCount();

  return (
    <div className="flex min-h-screen bg-gce-dark text-white">
      <Sidebar user={user} pendingCount={pendingCount} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AutoRefresh intervalMs={10000} />

        <header className="print:hidden sticky top-0 z-[1000] border-b border-white/10 bg-gce-dark/95 px-8 py-5 backdrop-blur">
          <h1 className="text-3xl font-bold capitalize">
            Welcome back, {user.username}
          </h1>
          <p className="mt-1 text-sm text-blue-200">
            GCE Fleet Management • Manager Overview
          </p>
        </header>

        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
