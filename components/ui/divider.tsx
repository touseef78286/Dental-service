import * as React from 'react';
import { cn } from '@utils/cn';

interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
}

export function Divider({ orientation = 'horizontal', className, ...props }: DividerProps) {
  return (
    <div
      className={cn(
        orientation === 'horizontal' ? 'h-px w-full bg-slate-200' : 'w-px h-full bg-slate-200',
        className,
      )}
      role="separator"
      aria-orientation={orientation}
      {...props}
    />
  );
}
