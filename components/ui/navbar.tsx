import * as React from 'react';
import Link from 'next/link';
import { cn } from '@utils/cn';

export interface NavItem {
  label: string;
  href: string;
}

interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  logo?: React.ReactNode;
  items: NavItem[];
  action?: React.ReactNode;
  activeItem?: string;
}

export function Navbar({ className, logo, items, action, activeItem, ...props }: NavbarProps) {
  return (
    <nav
      className={cn(
        'w-full bg-white/80 px-4 py-4 shadow-sm backdrop-blur-xl transition-colors duration-300',
        className,
      )}
      {...props}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          {logo}
          <div className="hidden items-center gap-6 md:flex">
            {items.map((item) => {
              const isActive = activeItem === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'text-sm font-medium transition duration-200 ease-in-out',
                    isActive
                      ? 'text-brand border-b-2 border-brand pb-1'
                      : 'text-slate-700 hover:text-brand',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-4">{action}</div>
      </div>
    </nav>
  );
}
