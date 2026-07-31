import { Metadata } from 'next';
import { findAllActiveServices } from '@lib/appointments/appointment.repository';
import { AppointmentWizard } from '@components/wizard/appointment-wizard';
import { Section } from '@components/ui/section';
import { Container } from '@components/ui/container';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';
import { SiteHeader } from '@components/ui/site-header';
import { SiteFooter } from '@components/ui/site-footer';

export const metadata: Metadata = {
  title: 'Book Appointment | Anas Dental Services',
  description: 'Book your dental appointment online at Anas Dental Services.',
  alternates: { canonical: '/book' },
};

export const revalidate = 3600;

interface BookPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function BookPage({ searchParams }: BookPageProps) {
  const params = await searchParams;
  const initialServiceSlug = typeof params.service === 'string' ? params.service : undefined;

  const dbServices = await findAllActiveServices();
  const services = dbServices.map((s) => ({
    ...s,
    price: s.price ? Number(s.price) : null,
  }));

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen bg-slate-50 pt-24 pb-24">
        <Section className="pb-8 pt-12 md:pt-16">
          <Container size="sm">
            <div className="text-center mb-10">
              <Heading as="h1" className="text-3xl md:text-4xl text-brand-900 mb-4">
                Book Your Appointment
              </Heading>
              <Text className="text-slate-600 text-lg">
                Please follow the steps below to schedule your visit with us.
              </Text>
            </div>

            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
              <AppointmentWizard services={services} initialServiceSlug={initialServiceSlug} />
            </div>
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
