import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Clinic Gallery | Anas Dental Services',
  description:
    'Take a virtual tour of our premium dental clinic in Lahore. See our state-of-the-art facilities and patient care environment.',
  alternates: { canonical: '/gallery' },
};

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
