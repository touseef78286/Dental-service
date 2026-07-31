import * as React from 'react';
import { cn } from '@utils/cn';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, helperText, error, id, ...props }, ref) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;

    return (
      <div className={cn('space-y-2', className)}>
        {label ? (
          <label htmlFor={textareaId} className="text-sm font-medium text-slate-900">
            {label}
          </label>
        ) : null}
        <textarea
          id={textareaId}
          ref={ref}
          className={cn(
            'min-h-[120px] w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition duration-200 ease-in-out placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:cursor-not-allowed disabled:opacity-60',
            error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-200',
            className,
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={helperText || error ? `${textareaId}-helper` : undefined}
          {...props}
        />
        {error ? (
          <p id={`${textareaId}-helper`} className="text-sm text-rose-600">
            {error}
          </p>
        ) : helperText ? (
          <p id={`${textareaId}-helper`} className="text-sm text-slate-600">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
