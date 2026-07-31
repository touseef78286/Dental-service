import * as React from 'react';
import { cn } from '@utils/cn';

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  description?: string;
  id?: string;
}

export function Section({ title, description, className, children, id, ...props }: SectionProps) {
  return (
    <section id={id} className={cn('py-12 sm:py-16 lg:py-20', className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {title || description ? (
          <div className="mb-8 max-w-3xl">
            {title ? (
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">{title}</h2>
            ) : null}
            {description ? (
              <p className="mt-4 text-base leading-7 text-slate-600">{description}</p>
            ) : null}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}
