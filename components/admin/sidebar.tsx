'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  UserCheck,
  Image,
  MessageSquare,
  Settings,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Text } from '@components/ui/text';

export const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Appointments', href: '/admin/appointments', icon: CalendarDays },
  { label: 'Services', href: '/admin/services', icon: Sparkles },
  { label: 'Doctors', href: '/admin/doctors', icon: UserCheck },
  { label: 'Gallery', href: '/admin/gallery', icon: Image },
  { label: 'Contact Messages', href: '/admin/contact', icon: MessageSquare },
  { label: 'Clinic Settings', href: '/admin/settings', icon: Settings },
  { label: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldAlert },
];

export interface AdminSidebarProps {
  onItemClick?: () => void;
  role?: string;
}

export function AdminSidebar({ onItemClick, role }: AdminSidebarProps) {
  const pathname = usePathname();

  const visibleItems =
    role === 'ADMIN' ? navItems : navItems.filter((item) => item.href !== '/admin/audit-logs');

  return (
    <aside className="flex h-full flex-col bg-slate-900 text-white w-64 border-r border-slate-800">
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 px-6 border-b border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-slate-950 shadow-md">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <Text className="text-sm font-bold tracking-wide text-white">Anas Dental</Text>
          <Text className="text-[10px] uppercase font-semibold text-slate-400">Admin Portal</Text>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors min-h-[44px] ${
                isActive
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Footer System Version */}
      <div className="p-4 border-t border-slate-800 text-center">
        <Text className="text-[11px] text-slate-500">v1.0.0 • Protected Portal</Text>
      </div>
    </aside>
  );
}
