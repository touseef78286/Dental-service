import * as React from 'react';
import { AdminPageHeader } from '@components/admin/page-header';
import { AdminEmptyState } from '@components/admin/empty-state';
import { BarChart3 } from 'lucide-react';

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Analytics & Reporting"
        description="Patient booking trends, peak hours, and clinic performance metrics."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Analytics' }]}
      />
      <AdminEmptyState
        icon={BarChart3}
        title="Analytics Dashboard Locked"
        description="Visual charts, revenue reports, appointment conversion metrics, and peak hour distributions will be implemented in Milestone 6.4."
        milestoneBadge="Milestone 6.4 • Upcoming"
        actionLabel="View Performance Charts (Locked)"
      />
    </div>
  );
}
