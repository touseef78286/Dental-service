import * as React from 'react';
import { cn } from '@utils/cn';

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  caption?: string;
}

export function Table({ caption, className, children, ...props }: TableProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <table className={cn('min-w-full border-collapse text-left text-sm', className)} {...props}>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        {children}
      </table>
    </div>
  );
}

export type TableHeaderProps = React.HTMLAttributes<HTMLTableSectionElement>;
export function TableHeader({ className, ...props }: TableHeaderProps) {
  return <thead className={cn('bg-slate-50', className)} {...props} />;
}

export type TableBodyProps = React.HTMLAttributes<HTMLTableSectionElement>;
export function TableBody({ className, ...props }: TableBodyProps) {
  return <tbody className={cn('', className)} {...props} />;
}

export type TableRowProps = React.HTMLAttributes<HTMLTableRowElement>;
export function TableRow({ className, ...props }: TableRowProps) {
  return <tr className={cn('border-t border-slate-200 even:bg-slate-50', className)} {...props} />;
}

export type TableCellProps = React.TdHTMLAttributes<HTMLTableCellElement>;
export function TableCell({ className, ...props }: TableCellProps) {
  return <td className={cn('px-5 py-4 align-middle text-slate-700', className)} {...props} />;
}

export type TableHeaderCellProps = React.ThHTMLAttributes<HTMLTableCellElement>;
export function TableHeaderCell({ className, ...props }: TableHeaderCellProps) {
  return (
    <th
      className={cn('px-5 py-4 text-left text-sm font-semibold text-slate-900', className)}
      {...props}
    />
  );
}

export type TableCaptionProps = React.HTMLAttributes<HTMLTableCaptionElement>;
export function TableCaption({ className, ...props }: TableCaptionProps) {
  return <caption className={cn('sr-only', className)} {...props} />;
}
