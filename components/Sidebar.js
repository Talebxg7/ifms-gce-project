'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ClipboardList,
  Truck,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Car,
  Users,
  History,
  BarChart3
} from 'lucide-react';
import { logoutAction } from '@/app/actions';

export default function Sidebar({ user , pendingCount = 0 }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  const links =
    user.role === 'manager'
      ? [
          { href: '/manager', label: 'Dashboard', icon: LayoutDashboard },
          { href: '/manager/vehicles', label :'Vehicles', icon: Car},
          { href: '/manager/drivers', label : 'Drivers', icon : Users},
          {
            href: '/manager/orders',
            label: 'Movement Orders',
            icon: ClipboardList,
            badge: pendingCount,
           },
           { href: '/manager/trips', label: ' Trip History', icon: History},
           { href: '/manager/reports', label: 'Insights & Reports', icon: BarChart3 },
        ]
      : [{ href: '/driver', label: 'My Portal', icon: Truck }];

  return (
    <aside
      className={` print:hidden sticky top-0 flex h-screen flex-col justify-between border-r border-white/10 bg-black/25 p-4 text-white transition-all ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div>
        <div className="flex items-center justify-between">
          {!collapsed && <span className="text-lg font-bold">GCE Fleet</span>}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="rounded p-2 hover:bg-white/10"
            title={collapsed ? 'Expand menu' : 'Collapse menu'}
          >
            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}
          </button>
        </div>

        <nav className="mt-8 space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-lg p-3 text-sm font-medium ${
                  isActive ? 'bg-gce text-white' : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                <Icon size={20} />
                {!collapsed && <span>{link.label}</span>}
                {!collapsed && link.badge > 0 && (
                  <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-4">
        {!collapsed && (
          <div className="mb-3 px-2">
            <p className="font-semibold capitalize">{user.username}</p>
            <p className="text-xs capitalize text-blue-200">{user.role}</p>
          </div>
        )}

        <form action={logoutAction}>
          <button className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-red-300 hover:bg-red-600/20">
            <LogOut size={20} />
            {!collapsed && <span>Log Out</span>}
          </button>
        </form>
      </div>
    </aside>
  );
}
