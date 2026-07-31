import * as React from 'react';
import { Breadcrumb } from '@components/ui/breadcrumb';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface AdminPageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  action?: React.ReactNode;
}

export function AdminPageHeader({
  title,
  description,
  breadcrumbs = [{ label: 'Admin', href: '/admin' }],
  action,
}: AdminPageHeaderProps) {
  const formattedItems = breadcrumbs.map((b) => ({
    label: b.label,
    href: b.href,
  }));

  return (
    <div className="space-y-2 pb-6 border-b border-slate-200 sm:flex sm:items-center sm:justify-between sm:space-y-0">
      <div className="space-y-1">
        {breadcrumbs.length > 0 && <Breadcrumb items={formattedItems} />}
        <Heading as="h1" size="lg" className="text-slate-900 font-bold tracking-tight">
          {title}
        </Heading>
        {description && <Text className="text-sm text-slate-500">{description}</Text>}
      </div>
      {action && <div className="pt-2 sm:pt-0">{action}</div>}
    </div>
  );
}
