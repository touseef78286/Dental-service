'use client';

import * as React from 'react';
import { cn } from '@utils/cn';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

const positionStyles: Record<NonNullable<TooltipProps['position']>, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

export function Tooltip({ content, children, position = 'top' }: TooltipProps) {
  const id = React.useId();

  const child = React.isValidElement(children)
    ? React.cloneElement(children, {
        'aria-describedby': id,
        ...(typeof children.props.className === 'string'
          ? { className: children.props.className }
          : {}),
      })
    : children;

  return (
    <div className="group relative inline-flex">
      {child}
      <div
        id={id}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 invisible max-w-xs rounded-2xl bg-slate-950 px-3 py-2 text-xs text-white opacity-0 shadow-soft transition duration-200 ease-calm group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100',
          positionStyles[position],
        )}
      >
        {content}
      </div>
    </div>
  );
}
