import * as React from 'react';
import { cn } from '@utils/cn';

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  label?: string;
  size?: 'sm' | 'md';
  max?: number;
}

const sizeStyles: Record<NonNullable<ProgressProps['size']>, string> = {
  sm: 'h-2',
  md: 'h-3',
};

export function Progress({
  value,
  label,
  size = 'md',
  max = 100,
  className,
  ...props
}: ProgressProps) {
  const ratio = Math.min(Math.max(value / max, 0), 1);

  return (
    <div className={cn('space-y-2', className)} {...props}>
      {label ? (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>{label}</span>
          <span>{Math.round(ratio * 100)}%</span>
        </div>
      ) : null}
      <div className="rounded-full bg-slate-200 overflow-hidden">
        <div
          className={cn(
            'h-full rounded-full bg-brand transition-all duration-300 ease-calm',
            sizeStyles[size],
          )}
          role="progressbar"
          aria-valuenow={Math.round(ratio * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
}
