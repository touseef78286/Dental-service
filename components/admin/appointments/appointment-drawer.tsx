'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { AppointmentStatus } from '@prisma/client';
import { Drawer } from '@components/ui/drawer';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import { statusBadgeStyle, AppointmentItem } from './appointment-table';
import { DoctorOption } from './appointment-filters';
import {
  User,
  Mail,
  Phone,
  CheckCircle2,
  CheckCheck,
  XCircle,
  AlertCircle,
  History,
  FileText,
  Save,
  Loader2,
} from 'lucide-react';

export interface StatusHistoryEntry {
  id: string;
  fromStatus: AppointmentStatus;
  toStatus: AppointmentStatus;
  reason: string | null;
  createdAt: Date | string;
  changedBy: {
    name: string;
    email: string;
    role: string;
  } | null;
}

export interface AppointmentDetailFull extends AppointmentItem {
  statusHistory?: StatusHistoryEntry[];
}

export interface AppointmentDrawerProps {
  appointment: AppointmentDetailFull | null;
  open: boolean;
  onClose: () => void;
  doctors: DoctorOption[];
  onUpdateStatus: (
    id: string,
    newStatus: AppointmentStatus,
    reason?: string,
    expectedUpdatedAt?: string,
  ) => Promise<void>;
  onUpdateDetails: (
    id: string,
    assignedDoctorId: string | null,
    notes: string | null,
    expectedUpdatedAt?: string,
  ) => Promise<void>;
}

export function AppointmentDrawer({
  appointment,
  open,
  onClose,
  doctors,
  onUpdateStatus,
  onUpdateDetails,
}: AppointmentDrawerProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'history'>('details');
  const [assignedDoctorId, setAssignedDoctorId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [isSavingDetails, setIsSavingDetails] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    if (appointment) {
      setAssignedDoctorId(appointment.assignedDoctorId || '');
      setNotes(appointment.notes || '');
      setReason('');
      setStatusError(null);
    }
  }, [appointment]);

  if (!appointment) return null;

  const dateObj = new Date(appointment.dateTime);
  const dateStr = dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeStr = dateObj.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const isTerminalState = (
    [
      AppointmentStatus.COMPLETED,
      AppointmentStatus.CANCELLED,
      AppointmentStatus.NO_SHOW,
    ] as AppointmentStatus[]
  ).includes(appointment.status);

  const handleSaveDetails = async () => {
    setIsSavingDetails(true);
    setStatusError(null);
    try {
      await onUpdateDetails(
        appointment.id,
        assignedDoctorId || null,
        notes || null,
        typeof appointment.updatedAt === 'string'
          ? appointment.updatedAt
          : appointment.updatedAt.toISOString(),
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update details';
      setStatusError(msg);
    } finally {
      setIsSavingDetails(false);
    }
  };

  const handleStatusChange = async (newStatus: AppointmentStatus) => {
    setIsUpdatingStatus(true);
    setStatusError(null);
    try {
      await onUpdateStatus(
        appointment.id,
        newStatus,
        reason || undefined,
        typeof appointment.updatedAt === 'string'
          ? appointment.updatedAt
          : appointment.updatedAt.toISOString(),
      );
      setReason('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Status transition failed';
      setStatusError(msg);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="right"
      width="lg"
      title={`Ref ${appointment.appointmentNumber}`}
    >
      <div className="space-y-6 text-xs text-slate-800">
        {/* Header Summary */}
        <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
          <div className="flex items-center justify-between">
            <Badge className={`border ${statusBadgeStyle(appointment.status)}`}>
              {appointment.status}
            </Badge>
            <span className="text-[11px] text-slate-400">
              Created: {new Date(appointment.createdAt).toLocaleDateString()}
            </span>
          </div>
          <p className="mt-2 text-base font-bold text-slate-900">{appointment.name}</p>
          <p className="text-xs text-slate-500">{appointment.serviceName}</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 font-semibold transition-colors ${
              activeTab === 'details'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Overview & Actions</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 font-semibold transition-colors ${
              activeTab === 'history'
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Status History ({appointment.statusHistory?.length || 0})</span>
          </button>
        </div>

        {/* Error Alert */}
        {statusError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3 text-rose-800 border border-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <p className="leading-snug">{statusError}</p>
          </div>
        )}

        {/* Tab 1: Overview & Actions */}
        {activeTab === 'details' && (
          <div className="space-y-6">
            {/* Patient Info Card */}
            <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Patient Details
              </p>
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center gap-2 text-slate-700">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold">{appointment.name}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <a href={`mailto:${appointment.email}`} className="text-brand-700 underline">
                    {appointment.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <a href={`tel:${appointment.phone}`} className="text-brand-700 underline">
                    {appointment.phone}
                  </a>
                </div>
              </div>
            </div>

            {/* Schedule Info */}
            <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Schedule & Treatment
              </p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-slate-400 block text-[10px]">Service</span>
                  <span className="font-semibold text-slate-900">{appointment.serviceName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Date & Time</span>
                  <span className="font-semibold text-slate-900">
                    {dateStr} at {timeStr}
                  </span>
                </div>
              </div>
            </div>

            {/* Doctor Assignment & Notes Editor */}
            <div className="space-y-3 rounded-2xl border border-slate-200 p-4 bg-slate-50/50">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Staff Assignment & Notes
              </p>

              <div className="space-y-1">
                <label
                  htmlFor="doctorSelect"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Assigned Doctor / Staff
                </label>
                <select
                  id="doctorSelect"
                  value={assignedDoctorId}
                  onChange={(e) => setAssignedDoctorId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
                >
                  <option value="">Unassigned</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="appointmentNotes"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Clinical Notes
                </label>
                <textarea
                  id="appointmentNotes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add internal notes regarding patient preferences or medical considerations..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
                />
              </div>

              <Button
                type="button"
                onClick={handleSaveDetails}
                disabled={isSavingDetails}
                className="w-full justify-center gap-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800"
              >
                {isSavingDetails ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    Save Doctor & Notes
                  </>
                )}
              </Button>
            </div>

            {/* Status Transition State Machine Actions */}
            <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Status Actions
              </p>

              {isTerminalState ? (
                <div className="rounded-xl bg-slate-100 p-3 text-center text-slate-600 font-medium">
                  This appointment is in a terminal state ({appointment.status}). No status
                  transitions allowed.
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Optional reason for status change (logged to audit)..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {appointment.status === AppointmentStatus.PENDING && (
                      <>
                        <Button
                          type="button"
                          disabled={isUpdatingStatus}
                          onClick={() => handleStatusChange(AppointmentStatus.CONFIRMED)}
                          className="flex-1 justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Confirm
                        </Button>
                        <Button
                          type="button"
                          disabled={isUpdatingStatus}
                          onClick={() => handleStatusChange(AppointmentStatus.CANCELLED)}
                          className="flex-1 justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel
                        </Button>
                      </>
                    )}

                    {appointment.status === AppointmentStatus.CONFIRMED && (
                      <>
                        <Button
                          type="button"
                          disabled={isUpdatingStatus}
                          onClick={() => handleStatusChange(AppointmentStatus.COMPLETED)}
                          className="flex-1 justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
                        >
                          <CheckCheck className="h-4 w-4" />
                          Complete
                        </Button>
                        <Button
                          type="button"
                          disabled={isUpdatingStatus}
                          onClick={() => handleStatusChange(AppointmentStatus.NO_SHOW)}
                          className="flex-1 justify-center gap-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded-xl"
                        >
                          No Show
                        </Button>
                        <Button
                          type="button"
                          disabled={isUpdatingStatus}
                          onClick={() => handleStatusChange(AppointmentStatus.CANCELLED)}
                          className="flex-1 justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Status History Timeline */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {appointment.statusHistory && appointment.statusHistory.length > 0 ? (
              <div className="relative border-l-2 border-slate-200 pl-4 space-y-6">
                {appointment.statusHistory.map((history) => (
                  <div key={history.id} className="relative space-y-1">
                    <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-white" />
                    <div className="flex items-center gap-2">
                      <Badge className="bg-slate-100 text-slate-700 border-slate-200">
                        {history.fromStatus} → {history.toStatus}
                      </Badge>
                      <span className="text-[10px] text-slate-400">
                        {new Date(history.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {history.changedBy && (
                      <p className="text-[11px] text-slate-600">
                        Changed by{' '}
                        <span className="font-semibold text-slate-900">
                          {history.changedBy.name}
                        </span>{' '}
                        ({history.changedBy.role})
                      </p>
                    )}
                    {history.reason && (
                      <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                        &quot;{history.reason}&quot;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 italic rounded-2xl border border-dashed border-slate-200">
                No previous status changes recorded.
              </div>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}
