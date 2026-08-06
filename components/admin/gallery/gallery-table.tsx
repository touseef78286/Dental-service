'use client';

import * as React from 'react';
import Image from 'next/image';
import { Badge } from '@components/ui/badge';
import { Checkbox } from '@components/ui/checkbox';
import { AdminTableWrapper } from '@components/admin/admin-table';
import {
  Edit2,
  Trash2,
  ArrowUpDown,
  Image as ImageIcon,
  MoveUp,
  MoveDown,
  Layers,
} from 'lucide-react';

function isRemoteImage(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export interface AdminGalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  beforeUrl: string | null;
  caption: string | null;
  altText: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface GalleryTableProps {
  items: AdminGalleryItem[];
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  onEdit: (item: AdminGalleryItem) => void;
  onDelete: (item: AdminGalleryItem) => void;
  onMoveOrder: (id: string, direction: 'up' | 'down') => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onToggleSort: (column: string) => void;
}

export function GalleryTable({
  items,
  selectedIds,
  onSelectAll,
  onSelectRow,
  onEdit,
  onDelete,
  onMoveOrder,
  sortBy,
  onToggleSort,
}: GalleryTableProps) {
  const isAllSelected = items.length > 0 && items.every((item) => selectedIds.includes(item.id));

  const renderSortHeader = (label: string, column: string) => {
    const isSorted = sortBy === column;
    return (
      <button
        type="button"
        onClick={() => onToggleSort(column)}
        className="flex items-center gap-1 hover:text-slate-900 focus:outline-none"
      >
        <span>{label}</span>
        <ArrowUpDown
          className={`h-3.5 w-3.5 ${isSorted ? 'text-brand-600 font-bold' : 'text-slate-400'}`}
        />
      </button>
    );
  };

  return (
    <AdminTableWrapper>
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500 font-semibold">
          <tr>
            <th scope="col" className="p-4 w-10">
              <Checkbox
                checked={isAllSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
                aria-label="Select all gallery items"
              />
            </th>
            <th scope="col" className="p-4 w-20">
              {renderSortHeader('Order', 'displayOrder')}
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Item Title', 'title')}
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Category', 'category')}
            </th>
            <th scope="col" className="p-4">
              Type & Alt Text
            </th>
            <th scope="col" className="p-4">
              Status
            </th>
            <th scope="col" className="p-4 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.map((item, idx) => {
            const isSelected = selectedIds.includes(item.id);
            const isBeforeAfter = Boolean(item.beforeUrl);

            return (
              <tr
                key={item.id}
                className={`transition-colors hover:bg-slate-50/80 ${
                  isSelected ? 'bg-brand-50/40' : ''
                }`}
              >
                <td className="p-4">
                  <Checkbox
                    checked={isSelected}
                    onChange={(e) => onSelectRow(item.id, e.target.checked)}
                    aria-label={`Select ${item.title}`}
                  />
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1">
                    <span className="font-mono font-bold text-slate-700 w-5">
                      {item.displayOrder}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMoveOrder(item.id, 'up')}
                        className="text-slate-400 hover:text-brand-600 disabled:opacity-30"
                        title="Move Up"
                      >
                        <MoveUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => onMoveOrder(item.id, 'down')}
                        className="text-slate-400 hover:text-brand-600 disabled:opacity-30"
                        title="Move Down"
                      >
                        <MoveDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.altText}
                          fill
                          sizes="48px"
                          unoptimized={isRemoteImage(item.imageUrl)}
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-5 w-5 text-slate-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{item.title}</div>
                      {item.caption && (
                        <div className="text-[11px] text-slate-500 line-clamp-1">
                          {item.caption}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <Badge className="bg-slate-100 text-slate-700 border-slate-200">
                    {item.category}
                  </Badge>
                </td>
                <td className="p-4">
                  <div className="flex flex-col gap-1">
                    {isBeforeAfter ? (
                      <Badge className="bg-indigo-50 text-indigo-800 border-indigo-200 gap-1 w-fit">
                        <Layers className="h-3 w-3" />
                        Before / After Case
                      </Badge>
                    ) : (
                      <span className="text-[11px] text-slate-500 font-medium">Standard Image</span>
                    )}
                    <span
                      className="text-[11px] text-slate-400 italic truncate max-w-xs"
                      title={`ALT: ${item.altText}`}
                    >
                      Alt: {item.altText}
                    </span>
                  </div>
                </td>
                <td className="p-4">
                  {item.isActive ? (
                    <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200">
                      Active
                    </Badge>
                  ) : (
                    <Badge className="bg-slate-100 text-slate-600 border-slate-200">Disabled</Badge>
                  )}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                      title="Edit Item"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete Item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </AdminTableWrapper>
  );
}
