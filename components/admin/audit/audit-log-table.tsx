'use client';

import * as React from 'react';
import { Badge } from '@components/ui/badge';
import { AdminTableWrapper } from '@components/admin/admin-table';
import { formatPkt } from '@utils/datetime';
import { ArrowUpDown, Eye, Globe, MonitorSmartphone, Clock } from 'lucide-react';

export interface AuditLogItem {
  id: string;
  action: string;
  userId: string | null;
  actorName: string | null;
  email: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date | string;
}

// Category → badge color mapping for action types
export function getActionBadgeClass(action: string): string {
  if (action.startsWith('LOGIN_SUCCESS')) {
    return 'border bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (action.startsWith('LOGIN_')) {
    return 'border bg-rose-50 text-rose-800 border-rose-200';
  }
  if (action.startsWith('LOGOUT')) {
    return 'border bg-slate-100 text-slate-600 border-slate-200';
  }
  if (action.startsWith('APPOINTMENT')) {
    return 'border bg-blue-50 text-blue-800 border-blue-200';
  }
  if (action.startsWith('SERVICE')) {
    return 'border bg-violet-50 text-violet-800 border-violet-200';
  }
  if (action.startsWith('DOCTOR')) {
    return 'border bg-cyan-50 text-cyan-800 border-cyan-200';
  }
  if (action.startsWith('GALLERY')) {
    return 'border bg-pink-50 text-pink-800 border-pink-200';
  }
  if (action.startsWith('CONTACT_MESSAGE')) {
    return 'border bg-brand-50 text-brand-800 border-brand-200';
  }
  if (action.startsWith('CLINIC')) {
    return 'border bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'border bg-slate-100 text-slate-600 border-slate-200';
}

export interface AuditLogTableProps {
  items: AuditLogItem[];
  onViewDetails: (item: AuditLogItem) => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onToggleSort: (column: string) => void;
}

export function AuditLogTable({
  items,
  onViewDetails,
  sortBy,
  sortOrder,
  onToggleSort,
}: AuditLogTableProps) {
  const renderSortHeader = (label: string, column: string) => {
    const isSorted = sortBy === column;
    const ariaSort = isSorted ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none';
    return (
      <th scope="col" aria-sort={ariaSort} className="p-4">
        <button
          type="button"
          onClick={() => onToggleSort(column)}
          className="flex items-center gap-1 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 rounded"
        >
          <span>{label}</span>
          <ArrowUpDown
            className={`h-3.5 w-3.5 ${isSorted ? 'text-brand-600 font-bold' : 'text-slate-400'}`}
          />
        </button>
      </th>
    );
  };

  return (
    <AdminTableWrapper>
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500 font-semibold">
          <tr>
            {renderSortHeader('Action', 'action')}
            {renderSortHeader('Actor', 'email')}
            <th scope="col" className="p-4">
              IP Address
            </th>
            <th scope="col" className="p-4">
              User Agent
            </th>
            {renderSortHeader('Timestamp (PKT)', 'createdAt')}
            <th scope="col" className="p-4 text-right">
              Details
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.map((item) => {
            const pkt = formatPkt(item.createdAt);
            return (
              <tr key={item.id} className="transition-colors hover:bg-slate-50/80">
                <td className="p-4">
                  <Badge className={getActionBadgeClass(item.action)}>
                    <span className="max-w-[220px] truncate">{item.action}</span>
                  </Badge>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800 font-bold text-xs uppercase">
                      {(item.actorName || item.email || '?').slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-800">
                        {item.actorName || 'Unknown'}
                      </div>
                      <div className="truncate text-[11px] text-slate-500">{item.email || '—'}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <Globe className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-mono text-[11px]">{item.ipAddress || '—'}</span>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <MonitorSmartphone className="h-3.5 w-3.5 text-slate-400" />
                    <span className="max-w-[220px] truncate" title={item.userAgent || undefined}>
                      {item.userAgent || '—'}
                    </span>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 font-medium text-slate-900">
                    <Clock className="h-3.5 w-3.5 text-brand-600" />
                    <span>{pkt.date}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{pkt.time} (PKT)</div>
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => onViewDetails(item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </AdminTableWrapper>
  );
}
