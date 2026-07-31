import * as React from 'react';
import { Card } from '@components/ui/card';

export interface AdminTableProps {
  children: React.ReactNode;
  className?: string;
}

export function AdminTableWrapper({ children, className = '' }: AdminTableProps) {
  return (
    <Card
      className={`overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      <div className="overflow-x-auto">{children}</div>
    </Card>
  );
}
