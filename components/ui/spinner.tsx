'use client';

import * as React from 'react';
import { cn } from '@utils/cn';

interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const sizeStyles: Record<NonNullable<SpinnerProps['size']>, string> = {
  sm: 'h-5 w-5 border-2',
  md: 'h-8 w-8 border-2.5',
  lg: 'h-10 w-10 border-4',
};

export function Spinner({ size = 'md', label = 'Loading', className, ...props }: SpinnerProps) {
  return (
    <div className={cn('inline-flex items-center gap-3', className)} {...props}>
      <div
        className={cn(
          'animate-spin rounded-full border-current border-t-transparent text-brand',
          sizeStyles[size],
        )}
        role="status"
        aria-live="polite"
      >
        <span className="sr-only">{label}</span>
      </div>
      {label ? <span className="text-sm text-slate-600">{label}</span> : null}
    </div>
  );
}
