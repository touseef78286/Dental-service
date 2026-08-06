'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Search, X, Calendar, Filter } from 'lucide-react';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';
import { AppointmentStatus } from '@prisma/client';

export interface DoctorOption {
  id: string;
  name: string;
}

export interface ServiceOption {
  id: string;
  name: string;
}

export interface FilterState {
  search: string;
  status: string;
  serviceId: string;
  assignedDoctorId: string;
  dateFrom: string;
  dateTo: string;
}

export interface AppointmentFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  onReset: () => void;
  services: ServiceOption[];
  doctors: DoctorOption[];
}

export function AppointmentFilters({
  filters,
  onFilterChange,
  onReset,
  services,
  doctors,
}: AppointmentFiltersProps) {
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
    filters.search ||
    filters.status ||
    filters.serviceId ||
    filters.assignedDoctorId ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
          <Filter className="h-4 w-4 text-brand-600" />
          <span>Filter & Search Appointments</span>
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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {/* Search Input */}
        <div className="relative xl:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Search ref #, name, email, phone..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9 text-xs rounded-xl"
          />
        </div>

        {/* Status Dropdown */}
        <select
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
        >
          <option value="">All Statuses</option>
          <option value={AppointmentStatus.PENDING}>Pending</option>
          <option value={AppointmentStatus.CONFIRMED}>Confirmed</option>
          <option value={AppointmentStatus.COMPLETED}>Completed</option>
          <option value={AppointmentStatus.CANCELLED}>Cancelled</option>
          <option value={AppointmentStatus.NO_SHOW}>No Show</option>
        </select>

        {/* Service Dropdown */}
        <select
          value={filters.serviceId}
          onChange={(e) => onFilterChange({ ...filters, serviceId: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
        >
          <option value="">All Services</option>
          {services.map((svc) => (
            <option key={svc.id} value={svc.id}>
              {svc.name}
            </option>
          ))}
        </select>

        {/* Doctor Dropdown */}
        <select
          value={filters.assignedDoctorId}
          onChange={(e) => onFilterChange({ ...filters, assignedDoctorId: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
        >
          <option value="">All Staff / Doctors</option>
          {doctors.map((doc) => (
            <option key={doc.id} value={doc.id}>
              {doc.name}
            </option>
          ))}
        </select>

        {/* Date Range Inputs */}
        <div className="flex items-center gap-1.5 xl:col-span-1">
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onFilterChange({ ...filters, dateFrom: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
            title="Date From"
          />
        </div>
      </div>
    </div>
  );
}
