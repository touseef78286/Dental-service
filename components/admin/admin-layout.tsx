'use client';

import * as React from 'react';
import { useState } from 'react';
import { AdminSidebar } from './sidebar';
import { AdminTopbar, UserSessionInfo } from './topbar';
import { Drawer } from '@components/ui/drawer';

export interface AdminLayoutProps {
  user: UserSessionInfo;
  children: React.ReactNode;
}

export function AdminLayout({ user, children }: AdminLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar (Fixed) */}
      <div className="hidden lg:block shrink-0 h-full">
        <AdminSidebar role={user.role} />
      </div>

      {/* Mobile Drawer Sidebar */}
      <Drawer
        open={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        side="left"
        title="Admin Menu"
      >
        <div className="h-full bg-slate-900 -m-6 p-0">
          <AdminSidebar role={user.role} onItemClick={() => setIsMobileMenuOpen(false)} />
        </div>
      </Drawer>

      {/* Main Content Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminTopbar user={user} onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        {/* Scrollable Page Content Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
