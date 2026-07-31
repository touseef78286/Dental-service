'use client';

import Link from 'next/link';
import { Button } from '@components/ui/button';
import type { ButtonVariant, ButtonSize } from '@components/ui/button';

interface BookCtaProps {
  serviceSlug?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function BookCta({ serviceSlug, variant = 'primary', size }: BookCtaProps) {
  const href = serviceSlug ? `/book?service=${serviceSlug}` : '/book';

  return (
    <Link href={href} passHref>
      <Button variant={variant} size={size}>
        Book Appointment
      </Button>
    </Link>
  );
}
