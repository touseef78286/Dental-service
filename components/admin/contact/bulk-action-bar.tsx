'use client';

import * as React from 'react';
import { Button } from '@components/ui/button';
import { MailCheck, MailX, Trash2, X } from 'lucide-react';

export interface BulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkRead: () => void;
  onBulkUnread: () => void;
  onBulkDelete: () => void;
  isProcessing: boolean;
}

export function BulkActionBar({
  selectedCount,
  onClearSelection,
  onBulkRead,
  onBulkUnread,
  onBulkDelete,
  isProcessing,
}: BulkActionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 rounded-2xl bg-slate-900 px-6 py-3 text-white shadow-2xl shadow-slate-950/40 border border-slate-800 animate-in fade-in slide-in-from-bottom-4"
    >
      <span className="text-xs font-semibold text-brand-400">{selectedCount} selected</span>
      <div className="h-4 w-px bg-slate-700" />
      <div className="flex items-center gap-2">
        <Button
          type="button"
          disabled={isProcessing}
          onClick={onBulkRead}
          className="h-8 gap-1.5 rounded-xl bg-brand-600 px-3 text-xs text-white hover:bg-brand-700"
        >
          <MailCheck className="h-3.5 w-3.5" />
          Bulk Mark Read
        </Button>
        <Button
          type="button"
          disabled={isProcessing}
          onClick={onBulkUnread}
          className="h-8 gap-1.5 rounded-xl bg-slate-600 px-3 text-xs text-white hover:bg-slate-700"
        >
          <MailX className="h-3.5 w-3.5" />
          Bulk Mark Unread
        </Button>
        <Button
          type="button"
          disabled={isProcessing}
          onClick={onBulkDelete}
          className="h-8 gap-1.5 rounded-xl bg-rose-600 px-3 text-xs text-white hover:bg-rose-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Bulk Delete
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
