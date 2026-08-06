import * as React from 'react';
import { LucideIcon } from 'lucide-react';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import { Card } from '@components/ui/card';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';

export interface AdminEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  milestoneBadge: string;
  actionLabel?: string;
}

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  milestoneBadge,
  actionLabel = 'Feature Locked',
}: AdminEmptyStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        <Icon className="h-8 w-8" />
      </div>

      <div className="mt-4">
        <Badge className="bg-slate-100 text-slate-700 border-slate-200">{milestoneBadge}</Badge>
      </div>

      <Heading as="h3" size="md" className="mt-3 text-slate-900 font-semibold">
        {title}
      </Heading>

      <Text className="mt-2 max-w-md text-sm text-slate-500 leading-relaxed">{description}</Text>

      <div className="mt-6">
        <Button disabled variant="outline" className="opacity-60 cursor-not-allowed">
          {actionLabel}
        </Button>
      </div>
    </Card>
  );
}
