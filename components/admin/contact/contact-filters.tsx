'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Search, X, Calendar, Filter } from 'lucide-react';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';

export interface StaffOption {
  id: string;
  name: string;
}

export interface ContactFilterState {
  search: string;
  isRead: string;
  assignedToId: string;
  dateFrom: string;
  dateTo: string;
}

export interface ContactFiltersProps {
  filters: ContactFilterState;
  onFilterChange: (filters: ContactFilterState) => void;
  onReset: () => void;
  staff: StaffOption[];
}

export function ContactFilters({ filters, onFilterChange, onReset, staff }: ContactFiltersProps) {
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
    filters.search || filters.isRead || filters.assignedToId || filters.dateFrom || filters.dateTo;

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
          <Filter className="h-4 w-4 text-brand-600" />
          <span>Filter & Search Messages</span>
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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* Search Input */}
        <div className="relative xl:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Search sender name, email, subject..."
            aria-label="Search messages"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9 text-xs rounded-xl"
          />
        </div>

        {/* Read Status Dropdown */}
        <select
          value={filters.isRead}
          aria-label="Filter by read status"
          onChange={(e) => onFilterChange({ ...filters, isRead: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
        >
          <option value="">All Messages</option>
          <option value="false">Unread Only</option>
          <option value="true">Read Only</option>
        </select>

        {/* Assignee Dropdown */}
        <select
          value={filters.assignedToId}
          aria-label="Filter by assignee"
          onChange={(e) => onFilterChange({ ...filters, assignedToId: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
        >
          <option value="">All Assignees</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        {/* Date Range Input */}
        <div className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onFilterChange({ ...filters, dateFrom: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
            aria-label="Messages from date"
          />
          <span className="text-slate-400">—</span>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => onFilterChange({ ...filters, dateTo: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
            aria-label="Messages to date"
          />
        </div>
      </div>
    </div>
  );
}
