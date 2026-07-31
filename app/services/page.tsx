import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@components/ui/button';
import { Card } from '@components/ui/card';
import { Grid } from '@components/ui/grid';
import { Heading } from '@components/ui/heading';
import { Section } from '@components/ui/section';
import { SiteFooter } from '@components/ui/site-footer';
import { SiteHeader } from '@components/ui/site-header';
import { Text } from '@components/ui/text';
import { EmptyState } from '@components/public/empty-state';
import {
  ShieldCheck,
  Sparkles,
  HeartPulse,
  UserCheck,
  CalendarDays,
  Clock3,
  Stethoscope,
} from 'lucide-react';
import { getActiveServices } from '@lib/public/public-content.service';
import type { PublicServiceDTO } from '@lib/public/public-content.dtos';

export const metadata: Metadata = {
  title: 'Dental Services | Anas Dental Services',
  description:
    'Explore our comprehensive range of dental services including cosmetic dentistry, orthodontics, implants, and routine care.',
  alternates: { canonical: '/services' },
  openGraph: {
    title: 'Dental Services | Anas Dental Services',
    description:
      'Explore our comprehensive range of dental services including cosmetic dentistry, orthodontics, implants, and routine care.',
    url: '/services',
    type: 'website',
    siteName: 'Anas Dental Services',
    images: [
      {
        url: '/images/og/services.jpg',
        width: 1200,
        height: 630,
        alt: 'Dental services at Anas Dental Services',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dental Services | Anas Dental Services',
    description:
      'Explore our comprehensive range of dental services including cosmetic dentistry, orthodontics, implants, and routine care.',
    images: ['/images/og/services.jpg'],
  },
};

const serviceIcons: Record<string, React.ReactNode> = {
  'family-dentistry': <ShieldCheck className="h-5 w-5 text-brand" />,
  'cosmetic-dentistry': <Sparkles className="h-5 w-5 text-brand" />,
  'preventive-care': <HeartPulse className="h-5 w-5 text-brand" />,
  'restorative-dentistry': <UserCheck className="h-5 w-5 text-brand" />,
  'emergency-care': <Clock3 className="h-5 w-5 text-brand" />,
  'oral-hygiene': <CalendarDays className="h-5 w-5 text-brand" />,
};

function serviceIcon(service: PublicServiceDTO) {
  return serviceIcons[service.slug] ?? <Stethoscope className="h-5 w-5 text-brand" />;
}

function buildJsonLd(services: PublicServiceDTO[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Dental Services | Anas Dental Services',
    itemListElement: services.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'DentalService',
        name: service.name,
        description: service.description,
      },
    })),
  };
}

export default async function ServicesPage() {
  const services = await getActiveServices();
  const jsonLd = buildJsonLd(services);

  return (
    <main id="main-content" className="bg-surface text-slate-950">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Section
        title="Our services"
        description="Complete dental care tailored to your comfort, health, and long-term smile goals."
      >
        <div className="space-y-8">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <Heading as="h1" size="xl" className="text-slate-950">
                Services built around modern care and patient comfort.
              </Heading>
              <Text className="mt-6 text-base leading-7 text-slate-600">
                Our clinic offers a full suite of dental treatments, from preventive exams to
                cosmetic smile design, with clear recommendations and thoughtful support.
              </Text>
            </div>
            <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <Text className="text-sm uppercase tracking-[0.3em] text-brand-soft">
                Appointment support
              </Text>
              <Heading as="h2" size="md" className="mt-4">
                Ready for a consultation?
              </Heading>
              <Text className="mt-4 text-sm leading-7 text-slate-600">
                Reach out to schedule a private visit or ask about the best treatment path for your
                smile.
              </Text>
              <Link href="/book">
                <Button variant="primary" className="mt-6">
                  Book Appointment
                </Button>
              </Link>
            </Card>
          </div>

          {services.length > 0 ? (
            <Grid columns="3" gap="lg">
              {services.map((service) => (
                <Card
                  key={service.slug}
                  className="rounded-[2rem] border-slate-200 p-8 shadow-soft"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-brandSoft/10">
                    {serviceIcon(service)}
                  </div>
                  <h3 className="mt-6 text-xl font-semibold text-slate-950">{service.name}</h3>
                  <Text className="mt-3 text-sm leading-7 text-slate-600">
                    {service.description}
                  </Text>
                  <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
                    <Clock3 className="h-4 w-4 text-brand" />
                    <span>Approx. {service.duration} min</span>
                  </div>
                  <Link href={`/book?service=${service.slug}`} className="mt-4 block">
                    <Button variant="outline" size="sm" className="w-full">
                      Book This Service
                    </Button>
                  </Link>
                </Card>
              ))}
            </Grid>
          ) : (
            <EmptyState
              title="Services will be listed here soon"
              message="Our clinic is preparing its full range of dental treatments."
            />
          )}
        </div>
      </Section>
      <SiteFooter />
    </main>
  );
}
