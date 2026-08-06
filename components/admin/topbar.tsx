'use client';

import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, Bell, User, Shield, KeyRound, Activity, LogOut, ChevronDown } from 'lucide-react';
import { Avatar } from '@components/ui/avatar';
import { Text } from '@components/ui/text';

export interface UserSessionInfo {
  name: string;
  email: string;
  role: string;
}

export interface AdminTopbarProps {
  user: UserSessionInfo;
  onOpenMobileMenu: () => void;
}

export function AdminTopbar({ user, onOpenMobileMenu }: AdminTopbarProps) {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  };

  const dropdownItems = [
    { label: 'Profile', icon: User, href: '/admin/settings?tab=profile', disabled: true },
    { label: 'Security', icon: Shield, href: '/admin/settings?tab=security', disabled: true },
    {
      label: 'Change Password',
      icon: KeyRound,
      href: '/admin/settings?tab=password',
      disabled: true,
    },
    { label: 'Activity Log', icon: Activity, href: '/admin/audit-logs', disabled: false },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      {/* Left: Mobile Menu Trigger */}
      <div className="flex items-center gap-3 lg:hidden">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 focus:outline-none"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Text className="text-sm font-bold text-slate-900">Anas Dental</Text>
      </div>

      <div className="hidden lg:block">
        {/* Placeholder for left-side header elements if needed */}
      </div>

      {/* Right: Notifications & User Profile */}
      <div className="flex items-center gap-4">
        {/* Notifications Placeholder */}
        <button
          type="button"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white" />
        </button>

        {/* User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-3 rounded-2xl border border-slate-200 p-1.5 pr-3 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
          >
            <Avatar
              fallback={user.name.charAt(0).toUpperCase()}
              size="sm"
              className="bg-brand-700 text-white"
            />
            <div className="hidden sm:block">
              <Text className="text-xs font-semibold text-slate-900 leading-tight">
                {user.name}
              </Text>
              <Text className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">
                {user.role}
              </Text>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-200/50 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>

              <div className="py-1">
                {dropdownItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      disabled={item.disabled}
                      onClick={() => {
                        setIsDropdownOpen(false);
                        if (!item.disabled) router.push(item.href);
                      }}
                      className={`flex w-full items-center gap-3 px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${
                        item.disabled
                          ? 'text-slate-400 cursor-not-allowed opacity-60'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{item.label}</span>
                      {item.disabled && (
                        <span className="ml-auto text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Soon
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-1 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
                >
                  <LogOut className="h-4 w-4 shrink-0 text-rose-500" />
                  <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
