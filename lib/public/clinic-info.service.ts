import { unstable_cache } from 'next/cache';
import type { PublicClinicInfoDTO } from './clinic-info.dtos';
import { getClinicInfoRow } from './clinic-info.repository';

export const PUBLIC_CLINIC_INFO_REVALIDATE = 300;

export const PUBLIC_CLINIC_INFO_TAG = 'public:clinic-info' as const;

function mapToDTO(row: Awaited<ReturnType<typeof getClinicInfoRow>>): PublicClinicInfoDTO {
  return {
    openTime: row.openTime,
    closeTime: row.closeTime,
    slotDuration: row.slotDuration,
    workingDays: row.workingDays,
    holidays: row.holidays,
  };
}

export const getPublicClinicInfo = unstable_cache(
  async () => mapToDTO(await getClinicInfoRow()),
  ['public', 'clinic-info'],
  { tags: [PUBLIC_CLINIC_INFO_TAG], revalidate: PUBLIC_CLINIC_INFO_REVALIDATE },
);
