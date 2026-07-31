'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@utils/cn';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  side?: 'left' | 'right';
  className?: string;
  width?: 'sm' | 'md' | 'lg';
}

const widthStyles: Record<NonNullable<DrawerProps['width']>, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
};

export function Drawer({
  open,
  onClose,
  title,
  children,
  side = 'right',
  width = 'md',
  className,
}: DrawerProps) {
  const [mounted, setMounted] = React.useState(false);
  const panelRef = React.useRef<HTMLElement>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Focus trap: focus the dialog on open, trap Tab within, restore on close.
  React.useEffect(() => {
    if (!mounted || !open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;

      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [mounted, open, onClose]);

  React.useEffect(() => {
    if (!mounted) return;

    if (open) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [mounted, open]);

  if (!mounted || !open) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-slate-950/30 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={cn(
          'relative z-10 flex h-full flex-col overflow-y-auto border-l border-slate-200 bg-white px-6 py-6 shadow-soft transition-transform duration-250 ease-calm',
          side === 'left' ? 'border-r' : 'border-l',
          side === 'left' ? 'translate-x-0' : 'translate-x-0',
          widthStyles[width],
          className,
        )}
        style={{
          transform: open
            ? 'translateX(0)'
            : side === 'left'
              ? 'translateX(-100%)'
              : 'translateX(100%)',
        }}
      >
        {title ? (
          <h2 id={titleId} className="text-lg font-semibold text-slate-950">
            {title}
          </h2>
        ) : null}
        <div className="mt-4 flex-1">{children}</div>
      </aside>
    </div>,
    document.body,
  );
}
