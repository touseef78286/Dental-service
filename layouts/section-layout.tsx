import * as React from 'react';
import { Container } from '@components/ui/container';

interface SectionLayoutProps {
  title: string;
  children: React.ReactNode;
  id?: string;
}

export function SectionLayout({ title, children, id }: SectionLayoutProps) {
  return (
    <section id={id} className="py-16 sm:py-20 lg:py-24">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-soft">
            {title}
          </p>
        </div>
        <div className="mt-10">{children}</div>
      </Container>
    </section>
  );
}
