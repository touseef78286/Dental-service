'use client';

import Link from 'next/link';
import * as React from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { Button } from '@components/ui/button';
import { Card } from '@components/ui/card';
import { Grid } from '@components/ui/grid';
import { Skeleton } from '@components/ui/skeleton';
import { Text } from '@components/ui/text';
import { EmptyState } from '@components/public/empty-state';
import type { PublicServiceDTO } from '@lib/public/public-content.dtos';

interface ServicesPreviewProps {}

const serviceIcons: Record<string, React.ReactNode> = {
  'family-dentistry': <ShieldCheck className="h-5 w-5 text-brand" />,
  'cosmetic-dentistry': <Sparkles className="h-5 w-5 text-brand" />,
  'preventive-care': <HeartPulse className="h-5 w-5 text-brand" />,
  'restorative-dentistry': <UserCheck className="h-5 w-5 text-brand" />,
  'emergency-care': <Clock3 className="h-5 w-5 text-brand" />,
  'oral-hygiene': <CalendarDays className="h-5 w-5 text-brand" />,
};

const IMAGE_SIZES = '(min-width: 640px) 33vw, 100vw';

function isRemoteImage(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function PreviewSkeleton() {
  return (
    <Grid columns="3" gap="md" className="gap-6" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <Card key={index} className="rounded-[2rem] border-slate-200 p-8">
          <Skeleton width="3rem" height="3rem" rounded="lg" />
          <Skeleton width="70%" height="1.5rem" rounded="md" className="mt-6" />
          <Skeleton width="100%" height="1rem" rounded="md" className="mt-4" />
          <Skeleton width="90%" height="1rem" rounded="md" className="mt-2" />
          <Skeleton width="30%" height="1rem" rounded="md" className="mt-8" />
        </Card>
      ))}
    </Grid>
  );
}

/**
 * Client component. Fetches GET /api/services on mount (server-rendered page
 * data is not available on the client-only home section) and renders the cards
 * with a loading skeleton, an accessible error + retry state, and an empty
 * state when no active services exist.
 */
export function ServicesPreview({}: ServicesPreviewProps) {
  const [services, setServices] = React.useState<PublicServiceDTO[] | null>(null);
  const [error, setError] = React.useState(false);

  const load = React.useCallback(async () => {
    setError(false);
    setServices(null);
    try {
      const response = await fetch('/api/services');
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const payload = (await response.json()) as { success: boolean; data: PublicServiceDTO[] };
      if (!payload.success) {
        throw new Error('Unexpected response shape.');
      }
      setServices(payload.data);
    } catch {
      setError(true);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div role="alert" className="rounded-[2rem] border border-red-200 bg-red-50 p-8 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-red-500">Something went wrong</p>
        <Text className="mt-4 text-base leading-7 text-slate-600">
          The service list could not be loaded right now. Please try again.
        </Text>
        <Button variant="primary" onClick={() => void load()} className="mt-6">
          Try again
        </Button>
      </div>
    );
  }

  if (services === null) {
    return <PreviewSkeleton />;
  }

  if (services.length === 0) {
    return (
      <EmptyState
        title="Services will be listed here soon"
        message="Our clinic is preparing its full range of dental treatments."
      />
    );
  }

  return (
    <Grid columns="3" gap="md" className="gap-6">
      {services.map((service) => (
        <Card
          key={service.slug}
          className="group rounded-[2rem] border-slate-200 p-8 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          {service.image ? (
            <div className="relative h-12 w-12 overflow-hidden rounded-2xl">
              <Image
                src={service.image}
                alt={service.name}
                fill
                sizes={IMAGE_SIZES}
                unoptimized={isRemoteImage(service.image)}
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brandSoft/10 text-brand">
              {serviceIcons[service.slug] ?? <Stethoscope className="h-5 w-5 text-brand" />}
            </div>
          )}
          <h3 className="mt-6 text-xl font-semibold text-slate-950">{service.name}</h3>
          <Text className="mt-3 text-sm leading-6 text-slate-600">{service.description}</Text>
          <Link href={`/book?service=${service.slug}`} passHref>
            <Button
              variant="ghost"
              className="mt-8 inline-flex items-center gap-2 p-0 h-auto text-brand"
            >
              Book Now <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>
      ))}
    </Grid>
  );
}
