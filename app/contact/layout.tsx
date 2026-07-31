import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Contact Us | Anas Dental Services',
  description:
    'Get in touch with Anas Dental Services. Find our clinic location in Lahore, contact numbers, and working hours.',
  alternates: { canonical: '/contact' },
};

export default function ContactLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
