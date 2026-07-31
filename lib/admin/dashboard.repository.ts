import { prisma } from '@lib/prisma';
import { AppointmentStatus } from '@prisma/client';

export interface DashboardStats {
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalContactMessages: number;
  unreadMessages: number;
}

/**
 * Single repository call returning all aggregated dashboard metrics.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const [appointmentCounts, totalContactMessages, unreadMessages] = await Promise.all([
    prisma.appointment.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
  ]);

  let totalAppointments = 0;
  let pendingAppointments = 0;
  let confirmedAppointments = 0;
  let completedAppointments = 0;
  let cancelledAppointments = 0;

  for (const group of appointmentCounts) {
    const count = group._count.id;
    totalAppointments += count;

    switch (group.status) {
      case AppointmentStatus.PENDING:
        pendingAppointments = count;
        break;
      case AppointmentStatus.CONFIRMED:
        confirmedAppointments = count;
        break;
      case AppointmentStatus.COMPLETED:
        completedAppointments = count;
        break;
      case AppointmentStatus.CANCELLED:
      case AppointmentStatus.NO_SHOW:
        cancelledAppointments += count;
        break;
    }
  }

  return {
    totalAppointments,
    pendingAppointments,
    confirmedAppointments,
    completedAppointments,
    cancelledAppointments,
    totalContactMessages,
    unreadMessages,
  };
}
