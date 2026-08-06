import * as React from 'react';
import { getDashboardStats } from '@lib/admin/dashboard.repository';
import { AdminPageHeader } from '@components/admin/page-header';
import { AdminStatCard } from '@components/admin/stat-card';
import { Card } from '@components/ui/card';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';
import { Badge } from '@components/ui/badge';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  CheckCheck,
  XCircle,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export default async function AdminDashboardPage() {
  // Single repository call returning all aggregated stats from live DB queries
  const stats = await getDashboardStats();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <AdminPageHeader
        title="Dashboard Overview"
        description="Live clinic activity metrics and operational statistics."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Dashboard' }]}
      />

      {/* Stat Cards Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AdminStatCard
          title="Total Appointments"
          value={stats.totalAppointments}
          icon={CalendarDays}
          badgeColor="brand"
          description="Lifetime bookings across all services"
        />
        <AdminStatCard
          title="Pending Review"
          value={stats.pendingAppointments}
          icon={Clock}
          badgeColor="amber"
          description="Awaiting staff confirmation"
        />
        <AdminStatCard
          title="Confirmed"
          value={stats.confirmedAppointments}
          icon={CheckCircle2}
          badgeColor="blue"
          description="Scheduled patient visits"
        />
        <AdminStatCard
          title="Completed"
          value={stats.completedAppointments}
          icon={CheckCheck}
          badgeColor="emerald"
          description="Successfully attended treatments"
        />
        <AdminStatCard
          title="Cancelled / No Show"
          value={stats.cancelledAppointments}
          icon={XCircle}
          badgeColor="rose"
          description="Cancelled or missed appointments"
        />
        <AdminStatCard
          title="Contact Messages"
          value={stats.totalContactMessages}
          icon={MessageSquare}
          badgeColor="slate"
          description={`${stats.unreadMessages} unread awaiting review`}
        />
      </div>

      {/* Quick Status Notice & Module Status Section */}
      <Card className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <Heading as="h3" size="sm" className="text-slate-900 font-bold">
              Admin Portal System Health
            </Heading>
            <Text className="text-xs text-slate-500">
              Authentication, Session Guards, and Database Aggregation Active
            </Text>
          </div>
          <Badge className="ml-auto bg-emerald-100 text-emerald-800 border-emerald-200">
            System Operational
          </Badge>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs text-slate-600">
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <p className="font-semibold text-slate-900 mb-1">Appointment Management</p>
            <p>
              Full status management, search, filters, bulk operations, and CSV export live in
              /admin/appointments.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <p className="font-semibold text-slate-900 mb-1">Services & Clinic Settings</p>
            <p>
              Service CRUD, operating hours, working days, and holiday calendar are managed via
              /admin/services and /admin/settings.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <p className="font-semibold text-slate-900 mb-1">Contact & Audit Logs</p>
            <p>
              Patient messages and read-only security audit events are tracked in /admin/contact and
              /admin/audit-logs.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
