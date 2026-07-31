import * as React from 'react';
import { cn } from '@utils/cn';

interface SectionTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  headline: string;
  label: string;
  description?: string;
}

export function SectionTitle({
  headline,
  label,
  description,
  className,
  ...props
}: SectionTitleProps) {
  return (
    <div className={cn('mx-auto max-w-3xl text-center', className)} {...props}>
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-soft">{label}</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
        {headline}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-7 text-slate-600">{description}</p>
      ) : null}
    </div>
  );
}
