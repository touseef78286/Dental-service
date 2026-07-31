'use client';

import * as React from 'react';
import { cn } from '@utils/cn';

export interface TabItem {
  value: string;
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  className?: string;
}

export function Tabs({ items, defaultValue, className }: TabsProps) {
  const [active, setActive] = React.useState(defaultValue ?? items[0]?.value);

  return (
    <div className={cn('space-y-4', className)}>
      <div role="tablist" className="flex flex-wrap gap-2 rounded-3xl bg-slate-100 p-1">
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`tab-${item.value}`}
            aria-selected={active === item.value}
            aria-controls={`panel-${item.value}`}
            onClick={() => setActive(item.value)}
            className={cn(
              'rounded-3xl px-4 py-2 text-sm font-medium transition-colors duration-200 ease-calm focus:outline-none focus:ring-2 focus:ring-brand-500',
              active === item.value
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:bg-white',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} tabIndex={0}>
        {items.find((item) => item.value === active)?.content}
      </div>
    </div>
  );
}
