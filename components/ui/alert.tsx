import * as React from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@utils/cn';

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
  onClose?: () => void;
}

const variantStyles: Record<NonNullable<AlertProps['variant']>, string> = {
  info: 'bg-blue-50 text-slate-950 border-blue-100',
  success: 'bg-emerald-50 text-emerald-950 border-emerald-100',
  warning: 'bg-amber-50 text-amber-950 border-amber-100',
  danger: 'bg-rose-50 text-rose-950 border-rose-100',
};

const iconStyles: Record<
  NonNullable<AlertProps['variant']>,
  React.ComponentType<{ className?: string }>
> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertTriangle,
};

export function Alert({
  variant = 'info',
  title,
  onClose,
  className,
  children,
  ...props
}: AlertProps) {
  const Icon = iconStyles[variant];

  return (
    <div
      role="status"
      className={cn(
        'group relative rounded-3xl border px-5 py-4 shadow-sm',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-1 h-5 w-5 flex-none" />
        <div className="min-w-0">
          {title ? <p className="text-sm font-semibold">{title}</p> : null}
          <div className="mt-1 text-sm leading-6">{children}</div>
        </div>
      </div>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss alert"
          className="absolute right-4 top-4 rounded-full p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
