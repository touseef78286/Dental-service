import * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@utils/cn';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps extends React.HTMLAttributes<NavElement> {
  items: BreadcrumbItem[];
}

type NavElement = HTMLDivElement;

export function Breadcrumb({ items, className, ...props }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('text-sm', className)} {...props}>
      <ol className="flex flex-wrap items-center gap-2 text-slate-600">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {item.href ? (
              <a href={item.href} className="text-slate-600 transition hover:text-brand">
                {item.label}
              </a>
            ) : (
              <span className="font-medium text-slate-950">{item.label}</span>
            )}
            {index < items.length - 1 ? <ChevronRight className="h-4 w-4" /> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
