'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { AdminPageHeader } from '@components/admin/page-header';
import { AdminEmptyState } from '@components/admin/empty-state';
import { AdminLoadingState } from '@components/admin/loading-state';
import { AdminConfirmDialog } from '@components/admin/confirm-dialog';
import { GalleryTable, AdminGalleryItem } from '@components/admin/gallery/gallery-table';
import { GalleryDrawer } from '@components/admin/gallery/gallery-drawer';
import { Button } from '@components/ui/button';
import { Input } from '@components/ui/input';
import {
  Plus,
  Search,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function AdminGalleryPage() {
  const [items, setItems] = useState<AdminGalleryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('displayOrder');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedItem, setSelectedItem] = useState<AdminGalleryItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminGalleryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const fetchGalleryItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('pageSize', pageSize.toString());
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);
      if (search) params.set('search', search);
      if (categoryFilter) params.set('category', categoryFilter);
      if (isActiveFilter) params.set('isActive', isActiveFilter);

      const res = await fetch(`/api/admin/gallery?${params.toString()}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      }
    } catch {
      setNotification({ message: 'Failed to load gallery items.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, search, categoryFilter, isActiveFilter]);

  useEffect(() => {
    fetchGalleryItems();
  }, [fetchGalleryItems]);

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
    setSelectedItem(null);
    setIsDrawerOpen(true);
  };

  const handleEdit = (item: AdminGalleryItem) => {
    setSelectedItem(item);
    setIsDrawerOpen(true);
  };

  const handleDeletePrompt = (item: AdminGalleryItem) => {
    setDeleteTarget(item);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/gallery/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setNotification({ message: data.message, type: 'success' });
        setDeleteTarget(null);
        fetchGalleryItems();
      } else {
        setNotification({ message: data.message || 'Deletion failed.', type: 'error' });
      }
    } catch {
      setNotification({ message: 'Network error during deletion.', type: 'error' });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveItem = async (data: {
    id?: string;
    title: string;
    category: string;
    imageUrl: string;
    beforeUrl?: string | null;
    caption?: string | null;
    altText: string;
    displayOrder: number;
    isActive: boolean;
  }) => {
    const isEdit = Boolean(data.id);
    const url = isEdit ? `/api/admin/gallery/${data.id}` : '/api/admin/gallery';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const resData = await res.json();

    if (!res.ok || !resData.success) {
      throw new Error(resData.message || 'Failed to save gallery item.');
    }

    setNotification({ message: resData.message, type: 'success' });
    fetchGalleryItems();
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
      const res = await fetch('/api/admin/gallery/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: reorderPayload }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotification({ message: data.message, type: 'success' });
        fetchGalleryItems();
      }
    } catch {
      setNotification({ message: 'Failed to update order.', type: 'error' });
    }
  };

  const handleBulkActive = async (isActive: boolean) => {
    if (selectedIds.length === 0) return;
    try {
      const res = await fetch('/api/admin/gallery/bulk-active', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemIds: selectedIds, isActive }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setNotification({ message: data.message, type: 'success' });
        setSelectedIds([]);
        fetchGalleryItems();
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
        title="Clinic Gallery & Case Showcase"
        description="Manage treatment portfolio, before/after clinical transformations, image captions, SEO alt text, and showcase ordering."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Gallery' }]}
        action={
          <Button
            type="button"
            onClick={handleCreateNew}
            className="gap-2 rounded-xl bg-brand-600 text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Gallery Case</span>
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
              placeholder="Search gallery title, category, caption, alt text..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 text-xs rounded-xl"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
          >
            <option value="">All Categories</option>
            <option value="Cosmetic">Cosmetic</option>
            <option value="Implants">Implants</option>
            <option value="Orthodontics">Orthodontics</option>
            <option value="Restorative">Restorative</option>
            <option value="General">General</option>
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

        {(search || isActiveFilter || categoryFilter) && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearch('');
              setIsActiveFilter('');
              setCategoryFilter('');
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
            {selectedIds.length} gallery items selected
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
          icon={ImageIcon}
          title="No Gallery Showcase Items Found"
          description="No gallery cases match your filter. Click 'Add Gallery Case' to create a treatment portfolio entry."
          milestoneBadge="Gallery Showcase"
          actionLabel="Add Gallery Item"
        />
      ) : (
        <div className="space-y-4">
          <GalleryTable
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
              <span className="font-semibold text-slate-900">{total}</span> gallery items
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
      <GalleryDrawer
        item={selectedItem}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSave={handleSaveItem}
      />

      {/* Delete Confirmation Modal */}
      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete "${deleteTarget?.title}"?`}
        description="Are you sure you want to permanently delete this gallery showcase item? This action cannot be undone."
        confirmLabel="Yes, Delete Gallery Case"
        isDangerous
        isLoading={isDeleting}
      />
    </div>
  );
}
