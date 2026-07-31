'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@utils/cn';

interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  duration?: number;
  onDismiss?: () => void;
}

const variantStyles: Record<NonNullable<ToastProps['variant']>, string> = {
  default: 'bg-slate-950 text-white',
  success: 'bg-emerald-600 text-white',
  warning: 'bg-amber-600 text-slate-950',
  danger: 'bg-rose-600 text-white',
};

export function Toast({
  title,
  description,
  variant = 'default',
  duration = 5000,
  onDismiss,
  className,
  ...props
}: ToastProps) {
  React.useEffect(() => {
    if (!onDismiss) return;
    const timer = window.setTimeout(onDismiss, duration);
    return () => window.clearTimeout(timer);
  }, [duration, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'relative overflow-hidden rounded-3xl border px-5 py-4 shadow-soft',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          {description ? (
            <p className="mt-1 text-sm leading-6 text-current/80">{description}</p>
          ) : null}
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="rounded-full p-2 text-current/70 transition hover:text-current"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

interface ToastContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

const positionStyles: Record<NonNullable<ToastContainerProps['position']>, string> = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
};

export function ToastContainer({
  position = 'top-right',
  className,
  children,
  ...props
}: ToastContainerProps) {
  return (
    <div
      className={cn(
        'fixed z-50 flex max-w-sm flex-col gap-3 p-4',
        positionStyles[position],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
