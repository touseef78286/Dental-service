import * as React from 'react';
import { cn } from '@utils/cn';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string;
  height?: string;
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
}

const roundStyles: Record<NonNullable<SkeletonProps['rounded']>, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-xl',
  lg: 'rounded-2xl',
  full: 'rounded-full',
};

export function Skeleton({
  width = '100%',
  height = '1rem',
  rounded = 'md',
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn('bg-slate-200/70 animate-pulse', roundStyles[rounded], className)}
      style={{ width, height }}
      aria-hidden="true"
      {...props}
    />
  );
}
