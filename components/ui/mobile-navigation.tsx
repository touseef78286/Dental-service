import * as React from 'react';
import Link from 'next/link';
import { cn } from '@utils/cn';
import { Menu, X } from 'lucide-react';

export interface MobileNavItem {
  label: string;
  href: string;
}

interface MobileNavigationProps extends React.HTMLAttributes<HTMLDivElement> {
  items: MobileNavItem[];
}

export function MobileNavigation({ className, items, ...props }: MobileNavigationProps) {
  const [open, setOpen] = React.useState(false);
  const panelId = React.useId();

  return (
    <div className={cn('md:hidden', className)} {...props}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Toggle navigation"
        onClick={() => setOpen((current) => !current)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm transition hover:border-brand focus:outline-none focus:ring-2 focus:ring-brand-500"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open ? (
        <div
          id={panelId}
          className="mt-3 space-y-2 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft"
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-brand-soft/10 min-h-[44px] flex items-center"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
