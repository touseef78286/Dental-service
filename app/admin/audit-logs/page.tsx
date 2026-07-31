'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { AdminPageHeader } from '@components/admin/page-header';
import { AdminEmptyState } from '@components/admin/empty-state';
import { AdminLoadingState } from '@components/admin/loading-state';
import { AuditLogFilters, AuditLogFilterState } from '@components/admin/audit/audit-log-filters';
import { AuditLogTable, AuditLogItem } from '@components/admin/audit/audit-log-table';
import { AuditLogDrawer, AuditLogDetailFull } from '@components/admin/audit/audit-log-drawer';
import { Button } from '@components/ui/button';
import { Download, ShieldAlert, ChevronLeft, ChevronRight } from 'lucide-react';

const initialFilters: AuditLogFilterState = {
  search: '',
  action: '',
  email: '',
  dateFrom: '',
  dateTo: '',
};

export default function AdminAuditLogsPage() {
  const [items, setItems] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<AuditLogFilterState>(initialFilters);

  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLogDetailFull | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  // Fetch paginated & filtered audit logs
  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('pageSize', pageSize.toString());
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);

      if (filters.search) params.set('search', filters.search);
      if (filters.action) params.set('action', filters.action);
      if (filters.email) params.set('email', filters.email);
      if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.set('dateTo', filters.dateTo);

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        if (data.actor) setIsAdmin(data.actor.role === 'ADMIN');
      } else if (res.status === 403) {
        setNotification({
          message: 'Forbidden. Only administrators can view audit logs.',
          type: 'error',
        });
      }
    } catch {
      setNotification({ message: 'Failed to load audit logs.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, filters]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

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

  // View Details Drawer (fetch full record)
  const handleViewDetails = async (item: AuditLogItem) => {
    setSelectedLog(item);
    setIsDrawerOpen(true);
    try {
      const res = await fetch(`/api/admin/audit-logs/${item.id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedLog(data.log);
      }
    } catch {
      // Fallback
    }
  };

  // CSV Export Handler (filter-aware, ADMIN only)
  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.action) params.set('action', filters.action);
    if (filters.email) params.set('email', filters.email);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    params.set('sortBy', sortBy);
    params.set('sortOrder', sortOrder);

    window.open(`/api/admin/audit-logs/export?${params.toString()}`, '_blank');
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
        title="Security Audit Logs"
        description="Review system security events, authentication attempts, and audit metadata."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Audit Logs' }]}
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

      {/* Read-Only Notice */}
      <div
        className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
        role="status"
      >
        <ShieldAlert className="h-5 w-5 shrink-0 text-slate-500" />
        <p className="text-xs font-semibold text-slate-600">
          Read-only viewer. Audit logs are append-only — entries cannot be edited or deleted. PII
          redaction is active (no message bodies, phone numbers, or password hashes).
        </p>
      </div>

      {/* Filter Bar */}
      <AuditLogFilters
        filters={filters}
        onFilterChange={(f) => {
          setFilters(f);
          setPage(1);
        }}
        onReset={() => {
          setFilters(initialFilters);
          setPage(1);
        }}
      />

      {/* Data Table / Loading / Empty State */}
      {isLoading ? (
        <AdminLoadingState />
      ) : items.length === 0 ? (
        <AdminEmptyState
          icon={ShieldAlert}
          title="No Audit Logs Found"
          description="No audit events matched your current search and filter parameters. Try clearing your filters or selecting a different date range."
          milestoneBadge="Live Database View"
          actionLabel="Clear Search"
        />
      ) : (
        <div className="space-y-4">
          <AuditLogTable
            items={items}
            onViewDetails={handleViewDetails}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onToggleSort={handleToggleSort}
          />

          {/* Pagination Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
            <div>
              Showing <span className="font-semibold text-slate-900">{items.length}</span> of{' '}
              <span className="font-semibold text-slate-900">{total}</span> total audit events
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
      <AuditLogDrawer
        log={selectedLog}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  );
}
