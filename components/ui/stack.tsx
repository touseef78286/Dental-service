import * as React from 'react';
import { cn } from '@utils/cn';

interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: 'sm' | 'md' | 'lg';
  align?: 'start' | 'center' | 'end';
}

const gapStyles: Record<NonNullable<StackProps['gap']>, string> = {
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-6',
};

const alignStyles: Record<NonNullable<StackProps['align']>, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
};

export function Stack({ className, gap = 'md', align = 'start', ...props }: StackProps) {
  return (
    <div
      className={cn('flex flex-col', gapStyles[gap], alignStyles[align], className)}
      {...props}
    />
  );
}
