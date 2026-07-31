'use client';

import Link from 'next/link';
import { cn } from '@utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface BookCtaProps {
  serviceSlug?: string;
  href?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 focus-visible:ring-brand-500',
  secondary: 'bg-brand-soft text-slate-900 hover:bg-brand-soft/90 focus-visible:ring-brand-soft',
  ghost: 'bg-transparent text-slate-900 hover:bg-slate-100 focus-visible:ring-slate-300',
  outline:
    'border border-slate-300 bg-white text-slate-900 hover:border-slate-400 focus-visible:ring-slate-300',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-3 text-sm min-h-[44px] min-w-[44px]',
  md: 'px-4 py-3 text-base min-h-[44px]',
  lg: 'px-5 py-4 text-lg min-h-[44px]',
};

const baseStyles =
  'inline-flex items-center justify-center rounded-full font-medium transition duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

export function BookCta({
  serviceSlug,
  href,
  variant = 'primary',
  size = 'md',
  className,
  children,
}: BookCtaProps) {
  const resolvedHref = href ?? (serviceSlug ? `/book?service=${serviceSlug}` : '/book');

  return (
    <Link
      href={resolvedHref}
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
    >
      {children ?? 'Book Appointment'}
    </Link>
  );
}
