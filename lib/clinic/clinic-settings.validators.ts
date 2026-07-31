import { z } from 'zod';

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export const UpdateClinicSettingsSchema = z
  .object({
    openTime: z
      .string()
      .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Opening time must be in HH:MM format (24-hour)'),
    closeTime: z
      .string()
      .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Closing time must be in HH:MM format (24-hour)'),
    slotDuration: z.coerce
      .number()
      .int()
      .min(5, 'Slot duration must be at least 5 minutes')
      .max(240, 'Slot duration cannot exceed 240 minutes (4 hours)'),
    workingDays: z
      .array(z.number().int().min(0).max(6))
      .min(1, 'At least one working day must be selected'),
  })
  .refine((data) => hhmmToMinutes(data.openTime) < hhmmToMinutes(data.closeTime), {
    message: 'Opening time must be earlier than closing time.',
    path: ['closeTime'],
  });

export type UpdateClinicSettingsInput = z.infer<typeof UpdateClinicSettingsSchema>;

export const CreateHolidaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  reason: z.string().max(100, 'Reason cannot exceed 100 characters').optional(),
});

export type CreateHolidayInput = z.infer<typeof CreateHolidaySchema>;
