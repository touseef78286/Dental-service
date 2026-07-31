'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@components/ui/button';
import { Container } from '@components/ui/container';
import { MobileNavigation } from '@components/ui/mobile-navigation';
import { Navbar } from '@components/ui/navbar';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Doctors', href: '/doctors' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
];

export function SiteHeader() {
  const pathname = usePathname() ?? '/';

  return (
    <div className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
      <Container size="xl">
        <div className="flex items-center justify-between gap-4 py-4">
          <Navbar
            logo={
              <Link href="/" className="text-lg font-semibold tracking-tight text-slate-950">
                Anas Dental Services
              </Link>
            }
            items={navItems}
            activeItem={pathname}
            action={
              <Link href="/book" passHref>
                <Button variant="primary">Book Appointment</Button>
              </Link>
            }
            className="bg-transparent shadow-none"
          />
        </div>
        <MobileNavigation items={navItems} className="md:hidden" />
      </Container>
    </div>
  );
}
