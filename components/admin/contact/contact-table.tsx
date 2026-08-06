'use client';

import * as React from 'react';
import { Badge } from '@components/ui/badge';
import { Checkbox } from '@components/ui/checkbox';
import { AdminTableWrapper } from '@components/admin/admin-table';
import { formatPkt } from '@utils/datetime';
import { ArrowUpDown, Eye, User, Clock, MailOpen, Reply } from 'lucide-react';

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  isRead: boolean;
  readAt: Date | string | null;
  repliedAt: Date | string | null;
  assignedToId: string | null;
  assignedToName: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ContactTableProps {
  items: ContactMessageItem[];
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  onViewDetails: (item: ContactMessageItem) => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onToggleSort: (column: string) => void;
}

export function ContactTable({
  items,
  selectedIds,
  onSelectAll,
  onSelectRow,
  onViewDetails,
  sortBy,
  sortOrder,
  onToggleSort,
}: ContactTableProps) {
  const isAllSelected = items.length > 0 && items.every((item) => selectedIds.includes(item.id));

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
            <th scope="col" className="p-4 w-10">
              <Checkbox
                checked={isAllSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
                aria-label="Select all messages on this page"
              />
            </th>
            {renderSortHeader('Sender', 'name')}
            <th scope="col" className="p-4">
              Subject
            </th>
            <th scope="col" className="p-4">
              Status
            </th>
            <th scope="col" className="p-4">
              Reply
            </th>
            <th scope="col" className="p-4">
              Assigned To
            </th>
            {renderSortHeader('Received', 'createdAt')}
            <th scope="col" className="p-4 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            const pkt = formatPkt(item.createdAt);

            return (
              <tr
                key={item.id}
                className={`transition-colors hover:bg-slate-50/80 ${
                  isSelected ? 'bg-brand-50/40' : ''
                } ${item.isRead ? '' : 'bg-amber-50/30'}`}
              >
                <td className="p-4">
                  <Checkbox
                    checked={isSelected}
                    onChange={(e) => onSelectRow(item.id, e.target.checked)}
                    aria-label={`Select message from ${item.name}`}
                  />
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800 font-bold text-xs uppercase">
                      {item.name.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`truncate ${item.isRead ? 'font-medium text-slate-800' : 'font-bold text-slate-900'}`}
                      >
                        {item.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-500">{item.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div
                    className={`max-w-[220px] truncate ${item.isRead ? 'text-slate-700' : 'font-semibold text-slate-900'}`}
                  >
                    {item.subject || '(No subject)'}
                  </div>
                </td>
                <td className="p-4">
                  {item.isRead ? (
                    <Badge className="border bg-slate-100 text-slate-600 border-slate-200">
                      <MailOpen className="mr-1 h-3 w-3" />
                      Read
                    </Badge>
                  ) : (
                    <Badge className="border bg-amber-50 text-amber-800 border-amber-200">
                      Unread
                    </Badge>
                  )}
                </td>
                <td className="p-4">
                  {item.repliedAt ? (
                    <Badge className="border bg-emerald-50 text-emerald-800 border-emerald-200">
                      <Reply className="mr-1 h-3 w-3" />
                      Replied
                    </Badge>
                  ) : (
                    <span className="text-slate-400 italic">Pending</span>
                  )}
                </td>
                <td className="p-4">
                  {item.assignedToName ? (
                    <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                      <User className="h-3.5 w-3.5 text-slate-500" />
                      <span>{item.assignedToName}</span>
                    </div>
                  ) : (
                    <span className="text-slate-400 italic">Unassigned</span>
                  )}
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
                    <span>Details</span>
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
