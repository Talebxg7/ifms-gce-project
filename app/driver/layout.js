import { requireRole } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';
import AutoRefresh from '@/components/AutoRefresh';

export default async function DriverLayout({ children }) {
  const user = await requireRole('driver');

  return (
    <div className="flex min-h-screen bg-gce-dark text-white">
      <Sidebar user={user} />

      <main className="flex-1 p-8">
        <AutoRefresh />
        {children}
      </main>
    </div>
  );
}
