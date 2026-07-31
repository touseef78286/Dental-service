import * as React from 'react';
import { cn } from '@utils/cn';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, id, ...props }, ref) => {
    const generatedId = React.useId();
    const checkboxId = id ?? generatedId;

    return (
      <div className={cn('space-y-2', className)}>
        <div className="flex items-start gap-3">
          <input
            id={checkboxId}
            ref={ref}
            type="checkbox"
            className="mt-1 h-5 w-5 rounded-xl border border-slate-300 text-brand focus:ring-brand-500"
            {...props}
          />
          <div className="min-w-0">
            <label htmlFor={checkboxId} className="block text-sm font-medium text-slate-900">
              {label}
            </label>
            {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
          </div>
        </div>
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';
