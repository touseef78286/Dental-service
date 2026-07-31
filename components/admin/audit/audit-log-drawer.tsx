'use client';

import * as React from 'react';
import { Drawer } from '@components/ui/drawer';
import { Badge } from '@components/ui/badge';
import { AuditLogItem, getActionBadgeClass } from './audit-log-table';
import { formatPkt } from '@utils/datetime';
import { User, Mail, MonitorSmartphone, ShieldCheck, Fingerprint, Lock } from 'lucide-react';

export interface AuditLogDetailFull extends AuditLogItem {
  user?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface AuditLogDrawerProps {
  log: AuditLogDetailFull | null;
  open: boolean;
  onClose: () => void;
}

export function AuditLogDrawer({ log, open, onClose }: AuditLogDrawerProps) {
  if (!log) return null;

  const pkt = formatPkt(log.createdAt);

  return (
    <Drawer open={open} onClose={onClose} side="right" width="lg" title="Audit Log Entry">
      <div className="space-y-6 text-xs text-slate-800">
        {/* Header Summary */}
        <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
          <div className="flex items-center justify-between">
            <Badge className={getActionBadgeClass(log.action)}>
              <span className="max-w-[260px] truncate">{log.action}</span>
            </Badge>
            <span className="text-[11px] text-slate-400">Read-only record</span>
          </div>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            Immutable Audit Event
          </p>
          <p className="mt-1 text-sm text-slate-600">
            This entry is append-only and cannot be edited or deleted (DEC-025).
          </p>
        </div>

        {/* Actor Details */}
        <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Actor Information
          </p>
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center gap-2 text-slate-700">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-semibold">{log.user?.name || log.actorName || 'Unknown'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>{log.email || '—'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Fingerprint className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-mono text-[11px]">{log.userId || log.user?.id || '—'}</span>
            </div>
          </div>
        </div>

        {/* Event Details */}
        <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Event Details
          </p>
          <div className="space-y-1.5 pt-1 text-slate-600">
            <div className="flex items-center justify-between">
              <span>Event ID</span>
              <span className="font-mono text-[11px] text-slate-800">{log.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Action</span>
              <span className="font-semibold text-slate-800">{log.action}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>IP Address</span>
              <span className="font-mono text-[11px] text-slate-800">{log.ipAddress || '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Timestamp (PKT)</span>
              <span className="font-semibold text-slate-800">
                {pkt.date} • {pkt.time}
              </span>
            </div>
          </div>
        </div>

        {/* User Agent */}
        <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <MonitorSmartphone className="h-3.5 w-3.5" />
            User Agent
          </p>
          <p className="whitespace-pre-wrap break-all text-xs leading-relaxed text-slate-700 pt-1">
            {log.userAgent || '—'}
          </p>
        </div>

        {/* PII Notice */}
        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-slate-500 border border-slate-200">
          <Lock className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
          <p className="leading-snug">
            PII redaction active: contact message bodies, phone numbers, and password hashes are
            never stored or displayed in audit logs.
          </p>
        </div>
      </div>
    </Drawer>
  );
}
