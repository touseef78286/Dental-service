import * as React from 'react';
import { cn } from '@utils/cn';

export type TextSize = 'lg' | 'base' | 'sm' | 'xs';
export interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  size?: TextSize;
  variant?: 'default' | 'muted';
}

const textStyles: Record<TextSize, string> = {
  lg: 'text-lg leading-8',
  base: 'text-base leading-7',
  sm: 'text-sm leading-6',
  xs: 'text-xs leading-5',
};

export function Text({ size = 'base', variant = 'default', className, ...props }: TextProps) {
  return (
    <p
      className={cn(
        textStyles[size],
        variant === 'muted' ? 'text-slate-600' : 'text-slate-900',
        className,
      )}
      {...props}
    />
  );
}
