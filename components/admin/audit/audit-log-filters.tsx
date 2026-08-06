'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Search, X, Calendar, Filter, User } from 'lucide-react';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';

export interface AuditLogFilterState {
  search: string;
  action: string;
  email: string;
  dateFrom: string;
  dateTo: string;
}

export interface AuditLogFiltersProps {
  filters: AuditLogFilterState;
  onFilterChange: (filters: AuditLogFilterState) => void;
  onReset: () => void;
}

// Grouped action prefixes (backend filters via startsWith)
export const AUDIT_ACTION_GROUPS: { label: string; options: { value: string; label: string }[] }[] =
  [
    {
      label: 'Authentication',
      options: [
        { value: 'LOGIN_SUCCESS', label: 'Login Success' },
        { value: 'LOGIN_FAILURE', label: 'Login Failure' },
        { value: 'LOGIN_FAILURE_INACTIVE', label: 'Login Failure (Inactive)' },
        { value: 'LOGIN_FAILURE_LOCKED', label: 'Login Failure (Locked)' },
        { value: 'LOGOUT', label: 'Logout' },
      ],
    },
    {
      label: 'Appointments',
      options: [
        { value: 'APPOINTMENT_STATUS_CHANGE', label: 'Status Change' },
        { value: 'APPOINTMENT_DETAILS_UPDATE', label: 'Details Update' },
      ],
    },
    {
      label: 'Services',
      options: [
        { value: 'SERVICE_CREATE', label: 'Service Created' },
        { value: 'SERVICE_UPDATE', label: 'Service Updated' },
        { value: 'SERVICE_DELETE', label: 'Service Deleted' },
        { value: 'SERVICE_BULK_ACTIVE', label: 'Bulk Active Toggle' },
        { value: 'SERVICE_REORDER', label: 'Service Reordered' },
      ],
    },
    {
      label: 'Doctors & Staff',
      options: [
        { value: 'DOCTOR_CREATE', label: 'Doctor Created' },
        { value: 'DOCTOR_UPDATE', label: 'Doctor Updated' },
        { value: 'DOCTOR_DELETE', label: 'Doctor Deleted' },
        { value: 'DOCTOR_BULK_ACTIVE', label: 'Bulk Active Toggle' },
        { value: 'DOCTOR_REORDER', label: 'Doctor Reordered' },
      ],
    },
    {
      label: 'Gallery',
      options: [
        { value: 'GALLERY_CREATE', label: 'Gallery Item Created' },
        { value: 'GALLERY_UPDATE', label: 'Gallery Item Updated' },
        { value: 'GALLERY_DELETE', label: 'Gallery Item Deleted' },
        { value: 'GALLERY_BULK_ACTIVE', label: 'Bulk Active Toggle' },
        { value: 'GALLERY_REORDER', label: 'Gallery Reordered' },
      ],
    },
    {
      label: 'Clinic Settings',
      options: [
        { value: 'CLINIC_SETTINGS_UPDATE', label: 'Settings Updated' },
        { value: 'CLINIC_HOLIDAY_CREATE', label: 'Holiday Added' },
        { value: 'CLINIC_HOLIDAY_DELETE', label: 'Holiday Removed' },
      ],
    },
    {
      label: 'Contact Messages',
      options: [
        { value: 'CONTACT_MESSAGE_READ', label: 'Message Read' },
        { value: 'CONTACT_MESSAGE_ASSIGN', label: 'Message Assigned' },
        { value: 'CONTACT_MESSAGE_REPLIED', label: 'Message Replied' },
        { value: 'CONTACT_MESSAGE_DELETE', label: 'Message Deleted' },
      ],
    },
  ];

export function AuditLogFilters({ filters, onFilterChange, onReset }: AuditLogFiltersProps) {
  const [localSearch, setLocalSearch] = useState(filters.search);

  // Debounce search input by 350ms
  useEffect(() => {
    const handler = setTimeout(() => {
      if (localSearch !== filters.search) {
        onFilterChange({ ...filters, search: localSearch });
      }
    }, 350);
    return () => clearTimeout(handler);
  }, [localSearch, filters, onFilterChange]);

  // Sync external filter reset to local search
  useEffect(() => {
    setLocalSearch(filters.search);
  }, [filters.search]);

  const hasActiveFilters =
    filters.search || filters.action || filters.email || filters.dateFrom || filters.dateTo;

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
          <Filter className="h-4 w-4 text-brand-600" />
          <span>Filter & Search Audit Logs</span>
        </div>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            className="h-8 gap-1 px-3 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
          >
            <X className="h-3.5 w-3.5" />
            Clear Filters
          </Button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Search action, actor email, IP, user agent..."
            aria-label="Search audit logs"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9 text-xs rounded-xl"
          />
        </div>

        {/* Action Type Dropdown */}
        <select
          value={filters.action}
          aria-label="Filter by action type"
          onChange={(e) => onFilterChange({ ...filters, action: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
        >
          <option value="">All Actions</option>
          {AUDIT_ACTION_GROUPS.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        {/* Actor Email Dropdown */}
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Filter by actor email..."
            aria-label="Filter by actor email"
            value={filters.email}
            onChange={(e) => onFilterChange({ ...filters, email: e.target.value })}
            className="pl-9 text-xs rounded-xl"
          />
        </div>

        {/* Date Range Input */}
        <div className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onFilterChange({ ...filters, dateFrom: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
            aria-label="Logs from date"
          />
          <span className="text-slate-400">—</span>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => onFilterChange({ ...filters, dateTo: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
            aria-label="Logs to date"
          />
        </div>
      </div>
    </div>
  );
}
