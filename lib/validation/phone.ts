import { z } from 'zod';

// ---------------------------------------------------------------------------
// Pakistani phone number normalization (shared across public-facing modules)
// ---------------------------------------------------------------------------

export function normalizePhone(raw: string): string | null {
  const digits = raw.trim().replace(/\D/g, '');
  let local: string;

  if (digits.length === 12 && digits.startsWith('92')) {
    local = '0' + digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    local = digits;
  } else if (digits.length === 10 && digits.startsWith('3')) {
    local = '0' + digits;
  } else {
    return null;
  }

  if (!local.startsWith('03')) return null;

  return `${local.slice(0, 4)}-${local.slice(4)}`;
}

// ---------------------------------------------------------------------------
// Zod schemas
// ---------------------------------------------------------------------------

export const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .superRefine((raw, ctx) => {
    const normalized = normalizePhone(raw);
    if (!normalized) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Invalid Pakistani phone number. Accepted formats: 03XX-XXXXXXX, +923XXXXXXXXX, 03XXXXXXXXX',
      });
    }
  })
  .transform((raw) => normalizePhone(raw)!);

// Optional phone: blank or omitted is allowed; a provided value must be a valid
// Pakistani number and is normalized to canonical 03XX-XXXXXXX form.
export const optionalPhoneSchema = z.preprocess(
  (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val),
  z.union([z.undefined(), phoneSchema]),
);
