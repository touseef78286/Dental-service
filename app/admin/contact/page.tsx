'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { AdminPageHeader } from '@components/admin/page-header';
import { AdminEmptyState } from '@components/admin/empty-state';
import { AdminLoadingState } from '@components/admin/loading-state';
import { AdminConfirmDialog } from '@components/admin/confirm-dialog';
import {
  ContactFilters,
  ContactFilterState,
  StaffOption,
} from '@components/admin/contact/contact-filters';
import { ContactTable, ContactMessageItem } from '@components/admin/contact/contact-table';
import { ContactDrawer, ContactMessageDetailFull } from '@components/admin/contact/contact-drawer';
import { BulkActionBar } from '@components/admin/contact/bulk-action-bar';
import { Button } from '@components/ui/button';
import { Download, MessageSquare, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

const initialFilters: ContactFilterState = {
  search: '',
  isRead: '',
  assignedToId: '',
  dateFrom: '',
  dateTo: '',
};

export default function AdminContactPage() {
  const [items, setItems] = useState<ContactMessageItem[]>([]);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<ContactFilterState>(initialFilters);
  const [isAdmin, setIsAdmin] = useState(false);

  const [staff, setStaff] = useState<StaffOption[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessageDetailFull | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'single' | 'bulk' } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  // Fetch active staff for the assignee dropdown
  useEffect(() => {
    async function loadStaff() {
      try {
        const res = await fetch(
          '/api/admin/doctors?isActive=true&pageSize=100&sortBy=name&sortOrder=asc',
        );
        const data = await res.json();
        if (res.ok && data.success && Array.isArray(data.items)) {
          setStaff(
            data.items.map((d: { id: string; name: string }) => ({ id: d.id, name: d.name })),
          );
        }
      } catch {
        // Staff meta load fallback
      }
    }
    loadStaff();
  }, []);

  // Fetch paginated & filtered messages
  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('pageSize', pageSize.toString());
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);

      if (filters.search) params.set('search', filters.search);
      if (filters.isRead) params.set('isRead', filters.isRead);
      if (filters.assignedToId) params.set('assignedToId', filters.assignedToId);
      if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.set('dateTo', filters.dateTo);

      const res = await fetch(`/api/admin/messages?${params.toString()}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setUnreadCount(data.unreadCount ?? 0);
        if (data.actor) setIsAdmin(data.actor.role === 'ADMIN');
      }
    } catch {
      setNotification({ message: 'Failed to load messages.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, filters]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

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

  // View Details Drawer (fetch full detail with assignedTo)
  const handleViewDetails = async (item: ContactMessageItem) => {
    setSelectedMessage(item);
    setIsDrawerOpen(true);
    try {
      const res = await fetch(`/api/admin/messages/${item.id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedMessage(data.message);
      }
    } catch {
      // Fallback
    }
  };

  const refreshDetail = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/messages/${id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedMessage(data.message);
      }
    } catch {
      // Fallback
    }
  };

  // Single Status Update (read/unread/replied)
  const handleUpdateStatus = async (
    id: string,
    data: { isRead?: boolean; replied?: boolean },
    expectedUpdatedAt?: string,
  ) => {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, expectedUpdatedAt }),
    });

    const json = await res.json();

    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Status update failed.');
    }

    setNotification({ message: json.message, type: 'success' });
    fetchMessages();
    refreshDetail(id);
  };

  // Assign Message to Staff
  const handleAssign = async (
    id: string,
    assignedToId: string | null,
    expectedUpdatedAt?: string,
  ) => {
    const res = await fetch('/api/admin/messages/assign', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId: id, assignedToId, expectedUpdatedAt }),
    });

    const json = await res.json();

    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Assignment update failed.');
    }

    setNotification({ message: json.message, type: 'success' });
    fetchMessages();
    refreshDetail(id);
  };

  // Confirm & Delete (single or bulk)
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      if (deleteTarget.type === 'bulk') {
        const res = await fetch('/api/admin/messages', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messageIds: selectedIds, operation: 'delete' }),
        });
        const json = await res.json();
        if (res.ok && json.success) {
          setNotification({ message: json.message, type: 'success' });
          setSelectedIds([]);
          fetchMessages();
        } else {
          setNotification({ message: json.error || 'Bulk delete failed', type: 'error' });
        }
      } else if (selectedMessage) {
        const res = await fetch(`/api/admin/messages/${selectedMessage.id}`, {
          method: 'DELETE',
        });
        const json = await res.json();
        if (res.ok && json.success) {
          setNotification({ message: json.message, type: 'success' });
          setSelectedMessage(null);
          setIsDrawerOpen(false);
          fetchMessages();
        } else {
          setNotification({ message: json.error || 'Delete failed', type: 'error' });
        }
      }
    } catch {
      setNotification({ message: 'Network error during delete.', type: 'error' });
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  // Bulk Mark Read
  const handleBulkRead = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);

    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageIds: selectedIds, operation: 'mark_read' }),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setNotification({ message: json.message, type: 'success' });
        setSelectedIds([]);
        fetchMessages();
      } else {
        setNotification({ message: json.error || 'Bulk operation failed', type: 'error' });
      }
    } catch {
      setNotification({ message: 'Network error during bulk operation.', type: 'error' });
    } finally {
      setIsBulkProcessing(false);
    }
  };

  // Bulk Mark Unread
  const handleBulkUnread = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);

    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageIds: selectedIds, operation: 'mark_unread' }),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setNotification({ message: json.message, type: 'success' });
        setSelectedIds([]);
        fetchMessages();
      } else {
        setNotification({ message: json.error || 'Bulk operation failed', type: 'error' });
      }
    } catch {
      setNotification({ message: 'Network error during bulk operation.', type: 'error' });
    } finally {
      setIsBulkProcessing(false);
    }
  };

  // CSV Export Handler (filter-aware, ADMIN only)
  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.isRead) params.set('isRead', filters.isRead);
    if (filters.assignedToId) params.set('assignedToId', filters.assignedToId);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    params.set('sortBy', sortBy);
    params.set('sortOrder', sortOrder);

    window.open(`/api/admin/messages/export?${params.toString()}`, '_blank');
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
        title="Contact Messages Inbox"
        description="Review and respond to patient contact form submissions."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Contact Messages' }]}
        action={
          isAdmin ? (
            <Button
              type="button"
              onClick={handleExportCsv}
              className="gap-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </Button>
          ) : undefined
        }
      />

      {/* Unread Summary Banner */}
      <div
        role="status"
        className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4"
      >
        <Inbox className="h-5 w-5 shrink-0 text-amber-700" />
        <p className="text-xs font-semibold text-amber-900">
          {unreadCount} unread message{unreadCount === 1 ? '' : 's'}
        </p>
      </div>

      {/* Filter Bar */}
      <ContactFilters
        filters={filters}
        onFilterChange={(f) => {
          setFilters(f);
          setPage(1);
        }}
        onReset={() => {
          setFilters(initialFilters);
          setPage(1);
        }}
        staff={staff}
      />

      {/* Data Table / Loading / Empty State */}
      {isLoading ? (
        <AdminLoadingState />
      ) : items.length === 0 ? (
        <AdminEmptyState
          icon={MessageSquare}
          title="No Messages Found"
          description="No contact messages matched your current search and filter parameters. Try clearing your filters or selecting a different date range."
          milestoneBadge="Live Database View"
          actionLabel="Clear Search"
        />
      ) : (
        <div className="space-y-4">
          <ContactTable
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
              <span className="font-semibold text-slate-900">{total}</span> total messages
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
      <ContactDrawer
        message={selectedMessage}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        staff={staff}
        isAdmin={isAdmin}
        onRefresh={refreshDetail}
        onUpdateStatus={handleUpdateStatus}
        onAssign={handleAssign}
        onDelete={() => setDeleteTarget({ type: 'single' })}
      />

      {/* Delete Confirmation Dialog */}
      <AdminConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={
          deleteTarget?.type === 'bulk'
            ? `Delete ${selectedIds.length} Messages?`
            : 'Delete This Message?'
        }
        description={
          deleteTarget?.type === 'bulk'
            ? `This will permanently delete ${selectedIds.length} selected contact message(s). This action cannot be undone, and a deletion audit event will be recorded.`
            : 'This will permanently delete this contact message. This action cannot be undone, and a deletion audit event will be recorded.'
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDangerous
        isLoading={isDeleting}
      />

      {/* Floating Bulk Action Bar */}
      <BulkActionBar
        selectedCount={selectedIds.length}
        onClearSelection={() => setSelectedIds([])}
        onBulkRead={handleBulkRead}
        onBulkUnread={handleBulkUnread}
        onBulkDelete={() => setDeleteTarget({ type: 'bulk' })}
        isProcessing={isBulkProcessing}
      />
    </div>
  );
}
