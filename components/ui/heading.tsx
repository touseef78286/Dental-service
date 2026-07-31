import * as React from 'react';
import { cn } from '@utils/cn';

export type HeadingSize = 'xl' | 'lg' | 'md' | 'sm';
export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  size?: HeadingSize;
}

const headingStyles: Record<HeadingSize, string> = {
  xl: 'text-5xl sm:text-6xl',
  lg: 'text-3xl sm:text-4xl',
  md: 'text-2xl sm:text-3xl',
  sm: 'text-xl sm:text-2xl',
};

export function Heading({ as: Component = 'h2', size = 'lg', className, ...props }: HeadingProps) {
  return (
    <Component
      className={cn('font-semibold tracking-tight text-slate-950', headingStyles[size], className)}
      {...props}
    />
  );
}
