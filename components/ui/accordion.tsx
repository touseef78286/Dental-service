'use client';

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@utils/cn';

export interface AccordionItem {
  value: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  multiple?: boolean;
  className?: string;
}

export function Accordion({ items, multiple = false, className }: AccordionProps) {
  const [openItems, setOpenItems] = React.useState<string[]>([]);

  function toggleItem(value: string) {
    setOpenItems((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : multiple
          ? [...current, value]
          : [value],
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {items.map((item) => {
        const open = openItems.includes(item.value);
        return (
          <div
            key={item.value}
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
          >
            <button
              type="button"
              onClick={() => toggleItem(item.value)}
              aria-expanded={open}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-slate-950 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <span>{item.title}</span>
              <ChevronDown
                className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')}
              />
            </button>
            {open ? (
              <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-600">
                {item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
