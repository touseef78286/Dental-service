import { Badge } from '@components/ui/badge';
import { Button } from '@components/ui/button';
import { Card } from '@components/ui/card';
import { Grid } from '@components/ui/grid';
import { Heading } from '@components/ui/heading';
import { Section } from '@components/ui/section';
import { SiteFooter } from '@components/ui/site-footer';
import { SiteHeader } from '@components/ui/site-header';
import { Text } from '@components/ui/text';
import { Avatar } from '@components/ui/avatar';
import { ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us | Anas Dental Services',
  description:
    'Learn more about Anas Dental Services, our experienced team of doctors, and our commitment to premium dental care in Lahore.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <main id="main-content" className="bg-surface text-slate-950">
      <SiteHeader />
      <Section
        title="About our clinic"
        description="Anas Dental Services provides calm, modern dental care designed around your comfort and confidence."
      >
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <Heading as="h1" size="xl" className="text-slate-950">
              A private dental clinic built for thoughtful care.
            </Heading>
            <Text className="text-base leading-7 text-slate-600">
              Founded to bring modern dentistry and gentle patient support together, our clinic is
              designed to feel welcoming, professional, and private. We believe every visit should
              be clear, calm, and focused on long-term wellness.
            </Text>
            <Text className="text-base leading-7 text-slate-600">
              From the first consultation to follow-up care, our team delivers treatment plans with
              friendly guidance, effective communication, and respectful pacing.
            </Text>
          </div>
          <Card className="space-y-6 rounded-[2rem] border-slate-200 bg-white p-8 shadow-soft">
            <div>
              <Badge>Our story</Badge>
              <Text className="mt-4 text-base leading-7 text-slate-600">
                Anas Dental Services was created to offer Lahore a premium dental experience with a
                patient-first approach and a calm clinic environment.
              </Text>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.75rem] bg-slate-50 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-brand-soft">Founded</p>
                <Text className="mt-3 text-lg font-semibold text-slate-950">2024</Text>
              </div>
              <div className="rounded-[1.75rem] bg-slate-50 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-brand-soft">Location</p>
                <Text className="mt-3 text-lg font-semibold text-slate-950">Lahore, Pakistan</Text>
              </div>
            </div>
          </Card>
        </div>
      </Section>

      <Section
        title="Mission"
        description="Patient-first dentistry with clear guidance and caring clinical support."
      >
        <Grid columns="2" gap="lg">
          <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-brandSoft/10 text-brand">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <Heading as="h2" size="md" className="mt-6 text-slate-950">
              Our mission
            </Heading>
            <Text className="mt-4 text-base leading-7 text-slate-600">
              To provide compassionate dental care that makes every patient feel informed, secure,
              and comfortable throughout their treatment journey.
            </Text>
          </Card>
          <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-brandSoft/10 text-brand">
              <Sparkles className="h-6 w-6" />
            </div>
            <Heading as="h2" size="md" className="mt-6 text-slate-950">
              Our vision
            </Heading>
            <Text className="mt-4 text-base leading-7 text-slate-600">
              To become a trusted local clinic where families choose to receive calm, modern, and
              reliable dental care for every treatment need.
            </Text>
          </Card>
        </Grid>
      </Section>

      <Section
        title="Why choose us"
        description="Trusted care rooted in experience, transparency, and a comfortable clinic atmosphere."
      >
        <Grid columns="3" gap="lg">
          {[
            {
              title: 'Care with comfort',
              description:
                'Patient comfort is prioritized across every consultation and treatment.',
              icon: <Sparkles className="h-5 w-5 text-brand" />,
            },
            {
              title: 'Modern environment',
              description:
                'A calm clinic atmosphere with professional hygiene and modern equipment.',
              icon: <ShieldCheck className="h-5 w-5 text-brand" />,
            },
            {
              title: 'Clear guidance',
              description: 'Transparent treatment plans with easy-to-understand recommendations.',
              icon: <UserCheck className="h-5 w-5 text-brand" />,
            },
          ].map((item) => (
            <Card key={item.title} className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-brandSoft/10">
                {item.icon}
              </div>
              <h3 className="mt-6 text-xl font-semibold text-slate-950">{item.title}</h3>
              <Text className="mt-3 text-sm leading-7 text-slate-600">{item.description}</Text>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section
        title="Meet the doctor"
        description="Professional leadership and trusted clinical care from Dr. Syed Gohar Abbas Gillani."
      >
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <Avatar alt="Dr. Syed Gohar Abbas Gillani" size="lg" />
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-brand-soft">
                    Dental director
                  </p>
                  <Heading as="h2" size="md" className="mt-2 text-slate-950">
                    Dr. Syed Gohar Abbas Gillani
                  </Heading>
                </div>
              </div>
              <Text className="text-base leading-7 text-slate-600">
                Dr. Syed brings over 15 years of experience in restorative and cosmetic dentistry.
                He focuses on creating calm treatment experiences and helping patients feel
                confident about their oral health.
              </Text>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-5">
                  <Text className="text-sm font-semibold text-slate-950">Qualifications</Text>
                  <Text className="mt-2 text-sm leading-7 text-slate-600">
                    BDS with advanced restorative training
                  </Text>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <Text className="text-sm font-semibold text-slate-950">Patient approach</Text>
                  <Text className="mt-2 text-sm leading-7 text-slate-600">
                    Personalized care built around comfort
                  </Text>
                </div>
              </div>
            </div>
          </Card>
          <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-950">Professional focus</h3>
                <Text className="mt-3 text-sm leading-7 text-slate-600">
                  The clinic prioritizes private care, modern treatment planning, and a welcoming
                  patient experience for every appointment.
                </Text>
              </div>
              <div className="space-y-4 rounded-[1.75rem] bg-slate-50 p-6">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-brand" />
                  <Text className="text-sm font-semibold text-slate-950">
                    15+ years of clinical practice
                  </Text>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-brand" />
                  <Text className="text-sm font-semibold text-slate-950">
                    Trusted care for families
                  </Text>
                </div>
              </div>
              <Button variant="secondary" onClick={() => window.location.assign('/contact')}>
                Schedule a consultation
              </Button>
            </div>
          </Card>
        </div>
      </Section>
      <SiteFooter />
    </main>
  );
}
