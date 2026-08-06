'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { AdminPageHeader } from '@components/admin/page-header';
import { AdminEmptyState } from '@components/admin/empty-state';
import { AdminLoadingState } from '@components/admin/loading-state';
import { AdminConfirmDialog } from '@components/admin/confirm-dialog';
import { DoctorTable, AdminDoctorItem } from '@components/admin/doctors/doctor-table';
import { DoctorDrawer } from '@components/admin/doctors/doctor-drawer';
import { Button } from '@components/ui/button';
import { Input } from '@components/ui/input';
import {
  UserPlus,
  Search,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Role } from '@prisma/client';

export default function AdminDoctorsPage() {
  const [items, setItems] = useState<AdminDoctorItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('displayOrder');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const [search, setSearch] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<AdminDoctorItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminDoctorItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const fetchDoctors = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('pageSize', pageSize.toString());
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);
      if (search) params.set('search', search);
      if (isActiveFilter) params.set('isActive', isActiveFilter);
      if (roleFilter) params.set('role', roleFilter);

      const res = await fetch(`/api/admin/doctors?${params.toString()}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      }
    } catch {
      setNotification({ message: 'Failed to load doctors list.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, search, isActiveFilter, roleFilter]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleToggleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  };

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

  const handleCreateNew = () => {
    setSelectedDoctor(null);
    setIsDrawerOpen(true);
  };

  const handleEdit = (item: AdminDoctorItem) => {
    setSelectedDoctor(item);
    setIsDrawerOpen(true);
  };

  const handleDeletePrompt = (item: AdminDoctorItem) => {
    setDeleteTarget(item);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/doctors/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setNotification({ message: data.message, type: 'success' });
        setDeleteTarget(null);
        fetchDoctors();
      } else {
        setNotification({ message: data.message || 'Deletion failed.', type: 'error' });
      }
    } catch {
      setNotification({ message: 'Network error during doctor deletion.', type: 'error' });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveDoctor = async (data: {
    id?: string;
    name: string;
    email: string;
    password?: string;
    role: Role;
    specialty?: string;
    qualifications?: string;
    yearsOfExperience?: number | null;
    bio?: string;
    image?: string | null;
    displayOrder: number;
    isActive: boolean;
  }) => {
    const isEdit = Boolean(data.id);
    const url = isEdit ? `/api/admin/doctors/${data.id}` : '/api/admin/doctors';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const resData = await res.json();

    if (!res.ok || !resData.success) {
      throw new Error(resData.message || 'Failed to save doctor profile.');
    }

    setNotification({ message: resData.message, type: 'success' });
    fetchDoctors();
  };

  const handleMoveOrder = async (id: string, direction: 'up' | 'down') => {
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const newItems = [...items];
    const tempOrder = newItems[idx].displayOrder;
    newItems[idx].displayOrder = newItems[targetIdx].displayOrder;
    newItems[targetIdx].displayOrder = tempOrder;

    const reorderPayload = newItems.map((item) => ({
      id: item.id,
      displayOrder: item.displayOrder,
    }));

    try {
      const res = await fetch('/api/admin/doctors/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: reorderPayload }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotification({ message: data.message, type: 'success' });
        fetchDoctors();
      }
    } catch {
      setNotification({ message: 'Failed to update order.', type: 'error' });
    }
  };

  const handleBulkActive = async (isActive: boolean) => {
    if (selectedIds.length === 0) return;
    try {
      const res = await fetch('/api/admin/doctors/bulk-active', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorIds: selectedIds, isActive }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setNotification({ message: data.message, type: 'success' });
        setSelectedIds([]);
        fetchDoctors();
      }
    } catch {
      setNotification({ message: 'Bulk action failed.', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      {notification && (
        <div
          role="alert"
          className={`flex items-center justify-between rounded-2xl p-4 text-xs font-semibold shadow-sm ${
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

      <AdminPageHeader
        title="Doctors & Clinical Staff Management"
        description="Manage practitioner profiles, clinical specialties, qualifications, public display order, and system roles."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Doctors' }]}
        action={
          <Button
            type="button"
            onClick={handleCreateNew}
            className="gap-2 rounded-xl bg-brand-600 text-white hover:bg-brand-700"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add New Doctor</span>
          </Button>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search doctor name, email, specialty, qualification..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 text-xs rounded-xl"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
          >
            <option value="">All Roles</option>
            <option value={Role.DOCTOR}>DOCTOR Only</option>
            <option value={Role.ADMIN}>ADMIN Only</option>
          </select>

          <select
            value={isActiveFilter}
            onChange={(e) => {
              setIsActiveFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
          >
            <option value="">All Statuses</option>
            <option value="true">Active Only</option>
            <option value="false">Disabled Only</option>
          </select>
        </div>

        {(search || isActiveFilter || roleFilter) && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearch('');
              setIsActiveFilter('');
              setRoleFilter('');
              setPage(1);
            }}
            className="h-8 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Floating Bulk Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl bg-slate-900 px-6 py-3 text-white shadow-xl">
          <span className="text-xs font-semibold text-brand-400">
            {selectedIds.length} doctors selected
          </span>
          <div className="flex gap-2 ml-auto">
            <Button
              type="button"
              onClick={() => handleBulkActive(true)}
              className="h-8 gap-1.5 rounded-xl bg-emerald-600 text-xs hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Enable Selected
            </Button>
            <Button
              type="button"
              onClick={() => handleBulkActive(false)}
              className="h-8 gap-1.5 rounded-xl bg-slate-700 text-xs hover:bg-slate-800"
            >
              <XCircle className="h-3.5 w-3.5" />
              Disable Selected
            </Button>
          </div>
        </div>
      )}

      {/* Table / Skeletons / Empty State */}
      {isLoading ? (
        <AdminLoadingState />
      ) : items.length === 0 ? (
        <AdminEmptyState
          icon={UserCheck}
          title="No Doctor Profiles Found"
          description="No clinical staff profiles match your query. Click 'Add New Doctor' to register a practitioner."
          milestoneBadge="Doctor Management"
          actionLabel="Add Doctor Profile"
        />
      ) : (
        <div className="space-y-4">
          <DoctorTable
            items={items}
            selectedIds={selectedIds}
            onSelectAll={handleSelectAll}
            onSelectRow={handleSelectRow}
            onEdit={handleEdit}
            onDelete={handleDeletePrompt}
            onMoveOrder={handleMoveOrder}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onToggleSort={handleToggleSort}
          />

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
            <div>
              Showing <span className="font-semibold text-slate-900">{items.length}</span> of{' '}
              <span className="font-semibold text-slate-900">{total}</span> doctors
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

      {/* Create / Edit Drawer */}
      <DoctorDrawer
        doctor={selectedDoctor}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSave={handleSaveDoctor}
      />

      {/* Delete Confirmation Modal */}
      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete Doctor Account for "${deleteTarget?.name}"?`}
        description="Are you sure you want to permanently delete this doctor account? If this practitioner has assigned appointment records, deletion will be blocked to preserve clinical history."
        confirmLabel="Yes, Delete Account"
        isDangerous
        isLoading={isDeleting}
      />
    </div>
  );
}
