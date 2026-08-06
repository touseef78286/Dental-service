'use client';

import * as React from 'react';
import { Badge } from '@components/ui/badge';
import { Checkbox } from '@components/ui/checkbox';
import { AdminTableWrapper } from '@components/admin/admin-table';
import { Edit2, Trash2, ArrowUpDown, Award, MoveUp, MoveDown } from 'lucide-react';
import { Role } from '@prisma/client';

export interface AdminDoctorItem {
  id: string;
  profileId: string | null;
  name: string;
  email: string;
  role: Role;
  specialty: string | null;
  qualifications: string | null;
  yearsOfExperience: number | null;
  bio: string | null;
  image: string | null;
  displayOrder: number;
  isActive: boolean;
  appointmentCount: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface DoctorTableProps {
  items: AdminDoctorItem[];
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  onEdit: (item: AdminDoctorItem) => void;
  onDelete: (item: AdminDoctorItem) => void;
  onMoveOrder: (id: string, direction: 'up' | 'down') => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onToggleSort: (column: string) => void;
}

export function DoctorTable({
  items,
  selectedIds,
  onSelectAll,
  onSelectRow,
  onEdit,
  onDelete,
  onMoveOrder,
  sortBy,
  onToggleSort,
}: DoctorTableProps) {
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
                aria-label="Select all staff members"
              />
            </th>
            <th scope="col" className="p-4 w-20">
              {renderSortHeader('Order', 'displayOrder')}
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Doctor / Staff Name', 'name')}
            </th>
            <th scope="col" className="p-4">
              Specialty & Qualifications
            </th>
            <th scope="col" className="p-4">
              {renderSortHeader('Experience', 'yearsOfExperience')}
            </th>
            <th scope="col" className="p-4">
              Role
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
                    aria-label={`Select ${item.name}`}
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
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800 font-bold text-xs uppercase">
                      {item.name.slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500">{item.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="font-medium text-slate-800">
                    {item.specialty || (
                      <span className="text-slate-400 italic">General Dentist</span>
                    )}
                  </div>
                  {item.qualifications && (
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                      <Award className="h-3 w-3 text-amber-500" />
                      <span>{item.qualifications}</span>
                    </div>
                  )}
                </td>
                <td className="p-4 font-medium text-slate-700">
                  {item.yearsOfExperience !== null ? `${item.yearsOfExperience} yrs` : 'N/A'}
                </td>
                <td className="p-4">
                  <Badge
                    className={
                      item.role === Role.ADMIN
                        ? 'bg-purple-50 text-purple-800 border-purple-200'
                        : 'bg-blue-50 text-blue-800 border-blue-200'
                    }
                  >
                    {item.role}
                  </Badge>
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
                      title="Edit Profile"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete Doctor"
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
