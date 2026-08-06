'use client';

import * as React from 'react';
import { Badge } from '@components/ui/badge';
import { Checkbox } from '@components/ui/checkbox';
import { AdminTableWrapper } from '@components/admin/admin-table';
import { Edit2, Trash2, ArrowUpDown, Clock, DollarSign, MoveUp, MoveDown } from 'lucide-react';

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  duration: number;
  price: number | null;
  displayOrder: number;
  image: string | null;
  isActive: boolean;
  appointmentCount: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ServiceTableProps {
  items: ServiceItem[];
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  onEdit: (item: ServiceItem) => void;
  onDelete: (item: ServiceItem) => void;
  onMoveOrder: (id: string, direction: 'up' | 'down') => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onToggleSort: (column: string) => void;
}

export function ServiceTable({
  items,
  selectedIds,
  onSelectAll,
  onSelectRow,
  onEdit,
  onDelete,
  onMoveOrder,
  sortBy,
  onToggleSort,
}: ServiceTableProps) {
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
                aria-label="Select all services"
              />
            </th>
            <th scope="col" className="p-4 w-20">
              {renderSortHeader('Order', 'displayOrder')}
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Service Name & Slug', 'name')}
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Duration', 'duration')}
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Price', 'price')}
            </th>
            <th scope="col" className="p-4">
              Status
            </th>
            <th scope="col" className="p-4">
              Appointments
            </th>
            <th scope="col" className="p-4 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.map((item, idx) => {
            const isSelected = selectedIds.includes(item.id);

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
                    aria-label={`Select service ${item.name}`}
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
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  <div className="font-mono text-[11px] text-brand-700">/{item.slug}</div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1 font-medium text-slate-800">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{item.duration} mins</span>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1 font-semibold text-slate-900">
                    <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{item.price !== null ? `$${item.price.toFixed(2)}` : 'Varies'}</span>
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
                <td className="p-4">
                  <span className="font-semibold text-slate-700">{item.appointmentCount}</span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-700"
                      title="Edit Service"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete Service"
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
