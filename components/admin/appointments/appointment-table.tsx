'use client';

import * as React from 'react';
import { AppointmentStatus } from '@prisma/client';
import { Badge } from '@components/ui/badge';
import { Checkbox } from '@components/ui/checkbox';
import { AdminTableWrapper } from '@components/admin/admin-table';
import { ArrowUpDown, Eye, Calendar, User, Clock } from 'lucide-react';

export interface AppointmentItem {
  id: string;
  appointmentNumber: string;
  name: string;
  email: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  assignedDoctorId: string | null;
  assignedDoctorName: string | null;
  dateTime: Date | string;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface AppointmentTableProps {
  items: AppointmentItem[];
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  onViewDetails: (item: AppointmentItem) => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onToggleSort: (column: string) => void;
}

export function statusBadgeStyle(status: AppointmentStatus) {
  switch (status) {
    case AppointmentStatus.PENDING:
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case AppointmentStatus.CONFIRMED:
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case AppointmentStatus.COMPLETED:
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case AppointmentStatus.CANCELLED:
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case AppointmentStatus.NO_SHOW:
      return 'bg-slate-100 text-slate-700 border-slate-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function AppointmentTable({
  items,
  selectedIds,
  onSelectAll,
  onSelectRow,
  onViewDetails,
  sortBy,
  _sortOrder,
  onToggleSort,
}: AppointmentTableProps & { _sortOrder?: 'asc' | 'desc' }) {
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
                aria-label="Select all appointments on this page"
              />
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Ref #', 'appointmentNumber')}
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Patient Details', 'name')}
            </th>
            <th scope="col" className="p-4">
              Service
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Appointment Date & Time', 'dateTime')}
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Status', 'status')}
            </th>
            <th scope="col" className="p-4">
              Assigned Doctor
            </th>
            <th scope="col" className="p-4 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            const dateObj = new Date(item.dateTime);
            const dateStr = dateObj.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const timeStr = dateObj.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            });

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
                    aria-label={`Select appointment ${item.appointmentNumber}`}
                  />
                </td>
                <td className="p-4 font-mono font-bold text-slate-900">{item.appointmentNumber}</td>
                <td className="p-4">
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  <div className="text-[11px] text-slate-500">{item.email}</div>
                  <div className="text-[11px] text-slate-500">{item.phone}</div>
                </td>
                <td className="p-4 font-medium text-slate-700">{item.serviceName}</td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 font-medium text-slate-900">
                    <Calendar className="h-3.5 w-3.5 text-brand-600" />
                    <span>{dateStr}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{timeStr}</span>
                  </div>
                </td>
                <td className="p-4">
                  <Badge className={`border ${statusBadgeStyle(item.status)}`}>{item.status}</Badge>
                </td>
                <td className="p-4">
                  {item.assignedDoctorName ? (
                    <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                      <User className="h-3.5 w-3.5 text-slate-500" />
                      <span>{item.assignedDoctorName}</span>
                    </div>
                  ) : (
                    <span className="text-slate-400 italic">Unassigned</span>
                  )}
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => onViewDetails(item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-brand-700 focus:outline-none"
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
