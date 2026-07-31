import * as React from 'react';
import { cn } from '@utils/cn';

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement>;

export function Badge({ className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-brand-soft/15 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand',
        className,
      )}
      {...props}
    />
  );
}
