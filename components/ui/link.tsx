import * as React from 'react';
import { cn } from '@utils/cn';

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement>;

export function Link({ className, ...props }: LinkProps) {
  return (
    <a
      className={cn(
        'inline-flex items-center gap-1 text-brand hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
        className,
      )}
      {...props}
    />
  );
}
