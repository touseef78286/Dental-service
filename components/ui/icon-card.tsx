import * as React from 'react';
import { cn } from '@utils/cn';
import type { LucideIcon } from 'lucide-react';

export interface IconCardProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function IconCard({ icon: Icon, title, description, className, ...props }: IconCardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-colors duration-200 ease-in-out hover:border-brand/20 hover:bg-brand-soft/10',
        className,
      )}
      {...props}
    >
      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft/10 text-brand">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-semibold text-slate-950">{title}</h3>
      <p className="mt-2 text-base leading-7 text-slate-600">{description}</p>
    </div>
  );
}
