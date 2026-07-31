import * as React from 'react';
import { cn } from '@utils/cn';

interface StateCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

export function StateCard({ title, description, icon, className, ...props }: StateCardProps) {
  return (
    <div
      className={cn('rounded-3xl border border-slate-200 bg-white p-6 shadow-sm', className)}
      {...props}
    >
      <div className="flex items-center gap-4">
        {icon ? (
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-brand">
            {icon}
          </div>
        ) : null}
        <div>
          <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </div>
    </div>
  );
}
