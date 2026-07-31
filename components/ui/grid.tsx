import * as React from 'react';
import { cn } from '@utils/cn';

interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: '1' | '2' | '3' | '4';
  gap?: 'sm' | 'md' | 'lg';
}

const gapStyles: Record<NonNullable<GridProps['gap']>, string> = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
};

const columnStyles: Record<NonNullable<GridProps['columns']>, string> = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-3',
  '4': 'grid-cols-1 md:grid-cols-4',
};

export function Grid({ className, columns = '2', gap = 'md', ...props }: GridProps) {
  return (
    <div className={cn('grid', columnStyles[columns], gapStyles[gap], className)} {...props} />
  );
}
