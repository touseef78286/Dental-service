'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { AppointmentStatus } from '@prisma/client';
import { AdminPageHeader } from '@components/admin/page-header';
import { AdminEmptyState } from '@components/admin/empty-state';
import { AdminLoadingState } from '@components/admin/loading-state';
import {
  AppointmentFilters,
  FilterState,
  DoctorOption,
  ServiceOption,
} from '@components/admin/appointments/appointment-filters';
import {
  AppointmentTable,
  AppointmentItem,
} from '@components/admin/appointments/appointment-table';
import {
  AppointmentDrawer,
  AppointmentDetailFull,
} from '@components/admin/appointments/appointment-drawer';
import { BulkActionBar } from '@components/admin/appointments/bulk-action-bar';
import { Button } from '@components/ui/button';
import { Download, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const initialFilters: FilterState = {
  search: '',
  status: '',
  serviceId: '',
  assignedDoctorId: '',
  dateFrom: '',
  dateTo: '',
};

export default function AdminAppointmentsPage() {
  const [items, setItems] = useState<AppointmentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('dateTime');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const [services, setServices] = useState<ServiceOption[]>([]);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentDetailFull | null>(
    null,
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  // Fetch Services & Doctors metadata
  useEffect(() => {
    async function loadMeta() {
      try {
        const docRes = await fetch('/api/admin/doctors')
          .then((r) => r.json())
          .catch(() => null);
        if (docRes && docRes.doctors) {
          setDoctors(docRes.doctors);
        }

        setServices([
          { id: 'clx001', name: 'Family Dentistry' },
          { id: 'clx002', name: 'Cosmetic Dentistry' },
          { id: 'clx003', name: 'Preventive Care' },
          { id: 'clx004', name: 'Restorative Dentistry' },
          { id: 'clx005', name: 'Emergency Care' },
          { id: 'clx006', name: 'Oral Hygiene' },
        ]);
      } catch {
        // Meta load fallback
      }
    }
    loadMeta();
  }, []);

  // Fetch paginated & filtered appointments
  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('pageSize', pageSize.toString());
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);

      if (filters.search) params.set('search', filters.search);
      if (filters.status) params.set('status', filters.status);
      if (filters.serviceId) params.set('serviceId', filters.serviceId);
      if (filters.assignedDoctorId) params.set('assignedDoctorId', filters.assignedDoctorId);
      if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.set('dateTo', filters.dateTo);

      const res = await fetch(`/api/admin/appointments?${params.toString()}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      }
    } catch {
      setNotification({ message: 'Failed to load appointments.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, filters]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Handle Sort Toggle
  const handleToggleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  };

  // Row Selection Handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(items.map((i) => i.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((i) => i !== id));
    }
  };

  // View Details Drawer
  const handleViewDetails = async (item: AppointmentItem) => {
    setSelectedAppointment(item);
    setIsDrawerOpen(true);
    try {
      const res = await fetch(`/api/admin/appointments/${item.id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedAppointment(data.appointment);
      }
    } catch {
      // Fallback
    }
  };

  // Single Status Update
  const handleUpdateStatus = async (
    id: string,
    newStatus: AppointmentStatus,
    reason?: string,
    expectedUpdatedAt?: string,
  ) => {
    const res = await fetch(`/api/admin/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, reason, expectedUpdatedAt }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Status update failed.');
    }

    setNotification({ message: data.message, type: 'success' });
    fetchAppointments();

    const refRes = await fetch(`/api/admin/appointments/${id}`);
    const refData = await refRes.json();
    if (refRes.ok && refData.success) {
      setSelectedAppointment(refData.appointment);
    }
  };

  // Single Details Update
  const handleUpdateDetails = async (
    id: string,
    assignedDoctorId: string | null,
    notes: string | null,
    expectedUpdatedAt?: string,
  ) => {
    const res = await fetch(`/api/admin/appointments/${id}/details`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignedDoctorId, notes, expectedUpdatedAt }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Details update failed.');
    }

    setNotification({ message: data.message, type: 'success' });
    fetchAppointments();

    const refRes = await fetch(`/api/admin/appointments/${id}`);
    const refData = await refRes.json();
    if (refRes.ok && refData.success) {
      setSelectedAppointment(refData.appointment);
    }
  };

  // Bulk Status Update
  const handleBulkStatus = async (status: AppointmentStatus) => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);

    try {
      const res = await fetch('/api/admin/appointments/bulk-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentIds: selectedIds, status }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setNotification({ message: data.message, type: 'success' });
        setSelectedIds([]);
        fetchAppointments();
      } else {
        setNotification({ message: data.message || 'Bulk operation failed', type: 'error' });
      }
    } catch {
      setNotification({ message: 'Network error during bulk operation.', type: 'error' });
    } finally {
      setIsBulkProcessing(false);
    }
  };

  // CSV Export Handler
  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.status) params.set('status', filters.status);
    if (filters.serviceId) params.set('serviceId', filters.serviceId);
    if (filters.assignedDoctorId) params.set('assignedDoctorId', filters.assignedDoctorId);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    params.set('sortBy', sortBy);
    params.set('sortOrder', sortOrder);

    window.open(`/api/admin/appointments/export?${params.toString()}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Toast Banner */}
      {notification && (
        <div
          role="alert"
          aria-live="polite"
          className={`flex items-center justify-between rounded-2xl p-4 text-xs font-semibold shadow-sm transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{notification.message}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-slate-500 hover:text-slate-800 font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Page Header */}
      <AdminPageHeader
        title="Appointments Management"
        description="Filter, review, assign doctors, and update patient appointment statuses."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Appointments' }]}
        action={
          <Button
            type="button"
            onClick={handleExportCsv}
            className="gap-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
        }
      />

      {/* Filter Bar */}
      <AppointmentFilters
        filters={filters}
        onFilterChange={(f) => {
          setFilters(f);
          setPage(1);
        }}
        onReset={() => {
          setFilters(initialFilters);
          setPage(1);
        }}
        services={services}
        doctors={doctors}
      />

      {/* Data Table / Skeletons / Empty State */}
      {isLoading ? (
        <AdminLoadingState />
      ) : items.length === 0 ? (
        <AdminEmptyState
          icon={Calendar}
          title="No Appointments Found"
          description="No appointments matched your current search and filter parameters. Try clearing your filters or selecting a different date range."
          milestoneBadge="Live Database View"
          actionLabel="Clear Search"
        />
      ) : (
        <div className="space-y-4">
          <AppointmentTable
            items={items}
            selectedIds={selectedIds}
            onSelectAll={handleSelectAll}
            onSelectRow={handleSelectRow}
            onViewDetails={handleViewDetails}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onToggleSort={handleToggleSort}
          />

          {/* Pagination Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
            <div>
              Showing <span className="font-semibold text-slate-900">{items.length}</span> of{' '}
              <span className="font-semibold text-slate-900">{total}</span> total appointments
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 gap-1 px-2.5 text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="font-semibold text-slate-900 px-2">
                Page {page} of {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 gap-1 px-2.5 text-xs"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Details Slide-Over Drawer */}
      <AppointmentDrawer
        appointment={selectedAppointment}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        doctors={doctors}
        onUpdateStatus={handleUpdateStatus}
        onUpdateDetails={handleUpdateDetails}
      />

      {/* Floating Bulk Action Bar */}
      <BulkActionBar
        selectedCount={selectedIds.length}
        onClearSelection={() => setSelectedIds([])}
        onBulkStatus={handleBulkStatus}
        isProcessing={isBulkProcessing}
      />
    </div>
  );
}
