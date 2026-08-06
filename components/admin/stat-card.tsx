import * as React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card } from '@components/ui/card';
import { Text } from '@components/ui/text';

export interface AdminStatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  description?: string;
  badgeColor?: 'brand' | 'amber' | 'emerald' | 'blue' | 'rose' | 'slate';
}

const colorStyles = {
  brand: 'bg-brand-50 text-brand-700 border-brand-100',
  amber: 'bg-amber-50 text-amber-700 border-amber-100',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  blue: 'bg-blue-50 text-blue-700 border-blue-100',
  rose: 'bg-rose-50 text-rose-700 border-rose-100',
  slate: 'bg-slate-50 text-slate-700 border-slate-100',
};

export function AdminStatCard({
  title,
  value,
  icon: Icon,
  description,
  badgeColor = 'brand',
}: AdminStatCardProps) {
  return (
    <Card className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <Text className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </Text>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl border ${colorStyles[badgeColor]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3">
        <p className="text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
    </Card>
  );
}
