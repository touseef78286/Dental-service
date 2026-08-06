'use client';

import * as React from 'react';
import { useState } from 'react';
import { Button } from '@components/ui/button';
import { Input } from '@components/ui/input';
import { AdminTableWrapper } from '@components/admin/admin-table';
import { Plus, Trash2, Calendar, AlertCircle, Loader2 } from 'lucide-react';

export interface ClinicHolidayItem {
  id: string;
  date: Date | string;
  reason: string | null;
  createdAt: Date | string;
}

export interface HolidayTableProps {
  holidays: ClinicHolidayItem[];
  onAddHoliday: (date: string, reason?: string) => Promise<void>;
  onDeleteHoliday: (id: string) => Promise<void>;
}

export function HolidayTable({ holidays, onAddHoliday, onDeleteHoliday }: HolidayTableProps) {
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    setIsAdding(true);
    setErrorMsg(null);

    try {
      await onAddHoliday(date, reason.trim() || undefined);
      setDate('');
      setReason('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add holiday date.';
      setErrorMsg(msg);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setErrorMsg(null);
    try {
      await onDeleteHoliday(id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete holiday date.';
      setErrorMsg(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Holiday Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs"
      >
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-slate-700">
          <Calendar className="h-4 w-4 text-brand-600" />
          <span>Register New Clinic Holiday / Closure Date</span>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3 text-rose-800 border border-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <p>{errorMsg}</p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3 items-end">
          <div className="space-y-1">
            <label htmlFor="holidayDate" className="block text-[11px] font-semibold text-slate-700">
              Holiday Date (YYYY-MM-DD) *
            </label>
            <Input
              id="holidayDate"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="text-xs rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="holidayReason"
              className="block text-[11px] font-semibold text-slate-700"
            >
              Reason / Holiday Name
            </label>
            <Input
              id="holidayReason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Eid ul-Fitr, Independence Day"
              className="text-xs rounded-xl"
            />
          </div>

          <Button
            type="submit"
            disabled={isAdding}
            className="gap-2 rounded-xl bg-brand-600 text-white hover:bg-brand-700 h-9"
          >
            {isAdding ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add Holiday
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Holidays List Table */}
      {holidays.length === 0 ? (
        <div className="p-8 text-center text-slate-400 italic rounded-2xl border border-dashed border-slate-200 bg-white text-xs">
          No registered clinic holidays. The clinic will follow default weekly working days.
        </div>
      ) : (
        <AdminTableWrapper>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500 font-semibold">
              <tr>
                <th scope="col" className="p-4">
                  Holiday Date
                </th>
                <th scope="col" className="p-4">
                  Reason / Name
                </th>
                <th scope="col" className="p-4">
                  Registered On
                </th>
                <th scope="col" className="p-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {holidays.map((h) => {
                const dateObj = new Date(h.date);
                const dateFormatted = dateObj.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  timeZone: 'UTC',
                });

                return (
                  <tr key={h.id} className="hover:bg-slate-50/80">
                    <td className="p-4 font-semibold text-slate-900">{dateFormatted}</td>
                    <td className="p-4 text-slate-700">
                      {h.reason || (
                        <span className="text-slate-400 italic">No reason provided</span>
                      )}
                    </td>
                    <td className="p-4 text-slate-500">
                      {new Date(h.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        disabled={deletingId === h.id}
                        onClick={() => handleDelete(h.id)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                        title="Delete Holiday"
                      >
                        {deletingId === h.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </AdminTableWrapper>
      )}
    </div>
  );
}
