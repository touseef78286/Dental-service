'use client';

import * as React from 'react';
import { Button } from '@components/ui/button';
import { AppointmentStatus } from '@prisma/client';
import { CheckCircle2, XCircle, X } from 'lucide-react';

export interface BulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkStatus: (status: AppointmentStatus) => void;
  isProcessing: boolean;
}

export function BulkActionBar({
  selectedCount,
  onClearSelection,
  onBulkStatus,
  isProcessing,
}: BulkActionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 rounded-2xl bg-slate-900 px-6 py-3 text-white shadow-2xl shadow-slate-950/40 border border-slate-800 animate-in fade-in slide-in-from-bottom-4">
      <span className="text-xs font-semibold text-brand-400">{selectedCount} selected</span>
      <div className="h-4 w-px bg-slate-700" />
      <div className="flex items-center gap-2">
        <Button
          type="button"
          disabled={isProcessing}
          onClick={() => onBulkStatus(AppointmentStatus.CONFIRMED)}
          className="h-8 gap-1.5 rounded-xl bg-blue-600 px-3 text-xs text-white hover:bg-blue-700"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Bulk Confirm
        </Button>
        <Button
          type="button"
          disabled={isProcessing}
          onClick={() => onBulkStatus(AppointmentStatus.CANCELLED)}
          className="h-8 gap-1.5 rounded-xl bg-rose-600 px-3 text-xs text-white hover:bg-rose-700"
        >
          <XCircle className="h-3.5 w-3.5" />
          Bulk Cancel
        </Button>
      </div>
      <button
        type="button"
        onClick={onClearSelection}
        className="ml-2 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
        aria-label="Clear selection"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
