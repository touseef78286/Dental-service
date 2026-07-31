import * as React from 'react';
import { cn } from '@utils/cn';

interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  description?: string;
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ className, label, description, id, ...props }, ref) => {
    const generatedId = React.useId();
    const radioId = id ?? generatedId;

    return (
      <div className={cn('space-y-2', className)}>
        <div className="flex items-start gap-3">
          <input
            id={radioId}
            ref={ref}
            type="radio"
            className="mt-1 h-5 w-5 rounded-full border border-slate-300 text-brand focus:ring-brand-500"
            {...props}
          />
          <div className="min-w-0">
            <label htmlFor={radioId} className="block text-sm font-medium text-slate-900">
              {label}
            </label>
            {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
          </div>
        </div>
      </div>
    );
  },
);

Radio.displayName = 'Radio';
