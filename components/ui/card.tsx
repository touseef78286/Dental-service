import * as React from 'react';
import { cn } from '@utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: boolean;
}

export function Card({ className, accent = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-colors duration-200 ease-in-out',
        accent && 'bg-slate-50 border-slate-200',
        className,
      )}
      {...props}
    />
  );
}
