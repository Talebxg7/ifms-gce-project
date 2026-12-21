'use client';
import { UserButton } from '@clerk/nextjs';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ClipboardList,
  Truck,
  PanelLeftClose,
  PanelLeftOpen,
  Car,
  Users,
  History,
  BarChart3,
  Shield,
} from 'lucide-react';

export default function Sidebar({ user , pendingCount = 0 }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

    const links =
    user.role === 'admin'
      ? [{ href: '/admin', label: 'Admin Control', icon: Shield }]
      : user.role === 'manager'
        ? [
            { href: '/manager', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard' },
            { href: '/manager/vehicles', label: 'Vehicles', icon: Car, permission: 'vehicles' },
            { href: '/manager/drivers', label: 'Drivers', icon: Users, permission: 'drivers' },
            {
              href: '/manager/orders',
              label: 'Movement Orders',
              icon: ClipboardList,
              badge: pendingCount,
              permission: 'orders',
            },
            { href: '/manager/trips', label: 'Trip History', icon: History, permission: 'trips' },
            { href: '/manager/reports', label: 'Insights & Reports', icon: BarChart3, permission: 'reports' },
          ].filter(
            (linkItem) =>
              Array.isArray(user.permissions) &&
              user.permissions.includes(linkItem.permission)
          )
        : [{ href: '/driver', label: 'My Portal', icon: Truck },
         { href: '/driver/my-trips', label: 'My Trips', icon: History },
         { href:'/driver/my-stats', label : 'My Stats', icon : BarChart3},
        ]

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

        <div className="flex items-center gap-3 border-t border-white/10 pt-4">
        <UserButton />
        {!collapsed && (
        <div>
          <p className="text-sm font-semibold capitalize">{user.username}</p>
          <p className="text-xs capitalize text-blue-200">{user.role}</p>
        </div>
      )}
        </div>
      </aside>
  );
}
