'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Drawer } from '@components/ui/drawer';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import { formatPktFull } from '@utils/datetime';
import { ContactMessageItem } from './contact-table';
import { StaffOption } from './contact-filters';
import {
  User,
  Mail,
  Phone,
  MailOpen,
  MailCheck,
  Reply,
  ReplyAll,
  Save,
  Loader2,
  AlertCircle,
  Trash2,
  History,
  RefreshCw,
} from 'lucide-react';

export interface ContactMessageDetailFull extends ContactMessageItem {
  assignedTo?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
}

export interface ContactDrawerProps {
  message: ContactMessageDetailFull | null;
  open: boolean;
  onClose: () => void;
  staff: StaffOption[];
  isAdmin: boolean;
  onRefresh: (id: string) => void;
  onUpdateStatus: (
    id: string,
    data: { isRead?: boolean; replied?: boolean },
    expectedUpdatedAt?: string,
  ) => Promise<void>;
  onAssign: (id: string, assignedToId: string | null, expectedUpdatedAt?: string) => Promise<void>;
  onDelete: (id: string) => void;
}

export function ContactDrawer({
  message,
  open,
  onClose,
  staff,
  isAdmin,
  onRefresh,
  onUpdateStatus,
  onAssign,
  onDelete,
}: ContactDrawerProps) {
  const [assignedToId, setAssignedToId] = useState<string>('');
  const [isSavingAssign, setIsSavingAssign] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (message) {
      setAssignedToId(message.assignedToId || '');
      setActionError(null);
    }
  }, [message]);

  if (!message) return null;

  const getUpdatedAt = () =>
    typeof message.updatedAt === 'string' ? message.updatedAt : message.updatedAt.toISOString();

  const handleSaveAssign = async () => {
    setIsSavingAssign(true);
    setActionError(null);
    try {
      await onAssign(message.id, assignedToId || null, getUpdatedAt());
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Assignment update failed');
    } finally {
      setIsSavingAssign(false);
    }
  };

  const handleToggleRead = async (nextRead: boolean) => {
    setIsUpdating(true);
    setActionError(null);
    try {
      await onUpdateStatus(message.id, { isRead: nextRead }, getUpdatedAt());
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Status update failed');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleReplied = async (nextReplied: boolean) => {
    setIsUpdating(true);
    setActionError(null);
    try {
      await onUpdateStatus(message.id, { replied: nextReplied }, getUpdatedAt());
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Reply status update failed');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Drawer open={open} onClose={onClose} side="right" width="lg" title="Contact Message">
      <div className="space-y-6 text-xs text-slate-800">
        {/* Header Summary */}
        <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {message.isRead ? (
                <Badge className="border bg-slate-100 text-slate-600 border-slate-200">
                  <MailOpen className="mr-1 h-3 w-3" />
                  Read
                </Badge>
              ) : (
                <Badge className="border bg-amber-50 text-amber-800 border-amber-200">Unread</Badge>
              )}
              {message.repliedAt && (
                <Badge className="border bg-emerald-50 text-emerald-800 border-emerald-200">
                  <Reply className="mr-1 h-3 w-3" />
                  Replied
                </Badge>
              )}
            </div>
            <span className="text-[11px] text-slate-400">
              Received: {formatPktFull(message.createdAt)} (PKT)
            </span>
          </div>
          <p className="mt-2 text-base font-bold text-slate-900">
            {message.subject || '(No subject)'}
          </p>
          <p className="text-xs text-slate-500">from {message.name}</p>
        </div>

        {/* Error Alert */}
        {actionError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3 text-rose-800 border border-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <div className="flex-1 space-y-2">
              <p className="leading-snug">{actionError}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onRefresh(message.id)}
                className="h-7 gap-1 px-2.5 text-xs border-rose-300 text-rose-700 hover:bg-rose-100"
              >
                <RefreshCw className="h-3 w-3" />
                Reload message
              </Button>
            </div>
          </div>
        )}

        {/* Contact Info */}
        <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Sender Details
          </p>
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center gap-2 text-slate-700">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-semibold">{message.name}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <a href={`mailto:${message.email}`} className="text-brand-700 underline">
                {message.email}
              </a>
            </div>
            {message.phone && (
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <a href={`tel:${message.phone}`} className="text-brand-700 underline">
                  {message.phone}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Message Body */}
        <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Message</p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 pt-1">
            {message.message}
          </p>
        </div>

        {/* Reply Tracking Timeline */}
        <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <History className="h-3.5 w-3.5" />
            Reply Tracking
          </p>
          <div className="space-y-1.5 pt-1 text-slate-600">
            <div className="flex items-center justify-between">
              <span>Read</span>
              <span className="font-semibold text-slate-800">
                {message.readAt ? formatPktFull(message.readAt) : 'Not opened yet'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Replied</span>
              <span className="font-semibold text-slate-800">
                {message.repliedAt ? formatPktFull(message.repliedAt) : 'Awaiting reply'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Assigned To</span>
              <span className="font-semibold text-slate-800">
                {message.assignedToName || 'Unassigned'}
              </span>
            </div>
          </div>
        </div>

        {/* Staff Assignment (ADMIN only) */}
        {isAdmin && (
          <div className="space-y-3 rounded-2xl border border-slate-200 p-4 bg-slate-50/50">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Assign To Staff
            </p>
            <div className="space-y-1">
              <label
                htmlFor="assigneeSelect"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Assigned Staff Member
              </label>
              <select
                id="assigneeSelect"
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="">Unassigned</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <Button
              type="button"
              onClick={handleSaveAssign}
              disabled={isSavingAssign}
              className="w-full justify-center gap-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800"
            >
              {isSavingAssign ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Assignment
                </>
              )}
            </Button>
          </div>
        )}

        {/* Status Actions */}
        <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Message Actions
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={isUpdating}
              onClick={() => handleToggleRead(!message.isRead)}
              className="flex-1 justify-center gap-1.5 bg-brand-600 text-white hover:bg-brand-700 rounded-xl"
            >
              {message.isRead ? (
                <>
                  <MailOpen className="h-4 w-4" />
                  Mark Unread
                </>
              ) : (
                <>
                  <MailCheck className="h-4 w-4" />
                  Mark Read
                </>
              )}
            </Button>

            {isAdmin && (
              <Button
                type="button"
                disabled={isUpdating}
                onClick={() => handleToggleReplied(!message.repliedAt)}
                className="flex-1 justify-center gap-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl"
              >
                {message.repliedAt ? (
                  <>
                    <Reply className="h-4 w-4" />
                    Mark Not Replied
                  </>
                ) : (
                  <>
                    <ReplyAll className="h-4 w-4" />
                    Mark Replied
                  </>
                )}
              </Button>
            )}

            {isAdmin && (
              <Button
                type="button"
                onClick={() => onDelete(message.id)}
                className="flex-1 justify-center gap-1.5 bg-rose-600 text-white hover:bg-rose-700 rounded-xl"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
