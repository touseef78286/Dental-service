'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Accordion,
  FadeIn,
  Avatar,
  Badge,
  Button,
  Card,
  Container,
  Grid,
  Heading,
  MobileNavigation,
  Navbar,
  Section,
  SectionTitle,
  Text,
} from '@components/ui';
import { ServicesPreview } from '@components/public/services-preview';
import { BookCta } from '@components/public/book-cta';
import { CLINIC_HOURS_DEFAULT } from '@lib/clinic/clinic-hours';
import { ArrowRight, Clock3, HeartPulse, MapPin, Phone, ShieldCheck, Sparkles } from 'lucide-react';

const navItems = [
  { label: 'Services', href: '#services' },
  { label: 'Why us', href: '#why' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

const trustMetrics = [
  {
    title: '15+ years',
    subtitle: 'Trusted patient care across Lahore',
    icon: <ShieldCheck className="h-5 w-5 text-brand" />,
  },
  {
    title: '2,000+ smiles',
    subtitle: 'Families served with comfort and confidence',
    icon: <HeartPulse className="h-5 w-5 text-brand" />,
  },
  {
    title: 'Modern suite',
    subtitle: 'State-of-the-art dental equipment',
    icon: <Sparkles className="h-5 w-5 text-brand" />,
  },
];

const benefits = [
  {
    title: 'Personalized treatment',
    description: 'Each plan is tailored to your comfort, wellness, and long-term goals.',
  },
  {
    title: 'Comfort-forward care',
    description: 'Luxury clinic touches with calm pacing and gentle expertise.',
  },
  {
    title: 'Transparent guidance',
    description: 'Clear recommendations and treatment steps so you always know what to expect.',
  },
  {
    title: 'Premium environment',
    description: 'A calm, elegant setting that feels more boutique than clinical.',
  },
];

const faqs = [
  {
    question: 'Is the clinic open for new patients?',
    answer:
      'Yes. New patient appointments are welcome, and the team supports smooth first-time visits.',
  },
  {
    question: 'Do you offer cosmetic dental treatments?',
    answer:
      'Yes. We provide smile refinement services, including restorative and aesthetic dental care.',
  },
  {
    question: 'What is the appointment process?',
    answer: 'Call or email to book, then receive a personalized consultation and treatment plan.',
  },
];

const sections = ['services', 'why', 'gallery', 'faq', 'contact'];

export default function HomePage() {
  const [activeSection, setActiveSection] = React.useState<string>('#services');

  React.useEffect(() => {
    const handleScroll = () => {
      const currentSection = sections.reduce(
        (closest, id) => {
          const element = document.getElementById(id);
          if (!element) return closest;
          const distance = Math.abs(element.getBoundingClientRect().top - 120);
          return closest.distance < distance ? closest : { id, distance };
        },
        { id: sections[0], distance: Number.POSITIVE_INFINITY },
      );

      setActiveSection(`#${currentSection.id}`);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <main id="main-content" className="overflow-x-hidden bg-surface text-slate-950">
      <div className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <Container size="xl">
          <div className="flex items-center justify-between gap-4 py-4">
            <Navbar
              logo={
                <div className="text-lg font-semibold tracking-tight text-slate-950">
                  Anas Dental Services
                </div>
              }
              items={navItems}
              activeItem={activeSection}
              action={<BookCta />}
              className="bg-transparent shadow-none"
            />
          </div>
          <MobileNavigation items={navItems} className="md:hidden" />
        </Container>
      </div>

      <Section className="pt-10 pb-16 lg:pt-16 lg:pb-24">
        <Container size="xl">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <FadeIn className="space-y-8">
              <div className="max-w-3xl">
                <Badge className="mb-4">Premium Dental Care</Badge>
                <Heading as="h1" size="lg" className="max-w-3xl leading-tight text-slate-950">
                  Elegantly crafted dental care for confident smiles in Lahore.
                </Heading>
                <Text className="mt-6 max-w-2xl text-base leading-7 text-slate-600">
                  Anas Dental Services blends modern dentistry with a calm, luxury clinic
                  experience. Our team focuses on comfort, clarity, and refined patient care in
                  every visit.
                </Text>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <BookCta variant="primary" size="lg" />
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => (window.location.href = 'tel:03036400032')}
                >
                  Call Now
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="rounded-[2rem] border-slate-200 bg-white p-6 shadow-soft">
                  <Text className="text-sm uppercase tracking-[0.3em] text-brand-soft">
                    Clinic Hours
                  </Text>
                  <Text className="mt-3 text-lg font-semibold text-slate-950">
                    {CLINIC_HOURS_DEFAULT.daysLabel}, {CLINIC_HOURS_DEFAULT.hoursLabel}
                  </Text>
                </Card>
                <Card className="rounded-[2rem] border-slate-200 bg-white p-6 shadow-soft">
                  <Text className="text-sm uppercase tracking-[0.3em] text-brand-soft">
                    Location
                  </Text>
                  <Text className="mt-3 text-lg font-semibold text-slate-950">
                    Near KM Boys & Girls Hostel, Retti Gun Road
                  </Text>
                </Card>
              </div>
            </FadeIn>

            <FadeIn className="relative">
              <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-brandSoft/10 to-brand/10 p-6 shadow-soft">
                <div className="absolute -left-6 top-10 h-24 w-24 rounded-full bg-brand/10 blur-2xl" />
                <div className="absolute -right-8 bottom-10 h-28 w-28 rounded-full bg-brandSoft/20 blur-2xl" />
                <div className="relative rounded-[1.75rem] bg-white/90 p-6 shadow-xl">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.3em] text-brand-soft">
                        Dental wellness
                      </p>
                      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">
                        Modern care in a calm, bespoke clinic.
                      </h2>
                    </div>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-3">
                      <Sparkles className="h-6 w-6 text-brand" />
                    </div>
                  </div>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl bg-slate-100 p-5">
                      <p className="text-sm text-slate-600">Focused treatments</p>
                      <p className="mt-3 text-lg font-semibold text-slate-950">
                        Gentle hygiene and restorative care
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-100 p-5">
                      <p className="text-sm text-slate-600">Patient comfort</p>
                      <p className="mt-3 text-lg font-semibold text-slate-950">
                        Luxury ambiance with private attention
                      </p>
                    </div>
                  </div>
                  <div className="mt-8 rounded-3xl bg-slate-950 p-4 text-white">
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-300">
                      Smile preview
                    </p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-3xl bg-slate-800 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Before</p>
                        <p className="mt-3 text-sm text-slate-200">
                          Initial smile assessment and comfortable consultation.
                        </p>
                      </div>
                      <div className="rounded-3xl bg-brand p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-brand-soft/80">
                          After
                        </p>
                        <p className="mt-3 text-sm text-white">
                          A refreshed, confident smile with premium detail.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </Container>
      </Section>

      <Section className="bg-white py-16 lg:py-20" id="services">
        <Container size="xl">
          <FadeIn>
            <SectionTitle
              label="Trusted care"
              headline="Every patient receives private, dependable dental expertise"
              description="Our clinic combines modern equipment with a calm, patient-centered experience designed for family comfort and lasting results."
            />
          </FadeIn>
          <Grid className="mt-12" columns="3" gap="lg">
            {trustMetrics.map((item) => (
              <FadeIn key={item.title}>
                <Card className="rounded-[2rem] border-slate-200 p-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brandSoft/10 text-brand">
                    {item.icon}
                  </div>
                  <h3 className="mt-6 text-2xl font-semibold text-slate-950">{item.title}</h3>
                  <Text className="mt-3 text-sm leading-6 text-slate-600">{item.subtitle}</Text>
                </Card>
              </FadeIn>
            ))}
          </Grid>
        </Container>
      </Section>

      <Section className="py-16 lg:py-20" id="services-preview">
        <Container size="xl">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
            <FadeIn>
              <SectionTitle
                label="Services preview"
                headline="Care pathways that support your whole family"
                description="A premium suite of restorative, cosmetic, and preventive dental services with a focus on clarity and gentle treatment."
              />
            </FadeIn>
            <FadeIn>
              <ServicesPreview />
            </FadeIn>
          </div>
        </Container>
      </Section>

      <Section className="bg-white py-16 lg:py-20" id="why">
        <Container size="xl">
          <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <FadeIn>
              <div className="max-w-2xl">
                <SectionTitle
                  label="Why choose us"
                  headline="A premium clinic experience—where modern dentistry meets thoughtful care"
                  description="We design every appointment around your comfort, results, and long-term wellbeing."
                />
                <div className="mt-10 space-y-4">
                  {benefits.map((benefit) => (
                    <div
                      key={benefit.title}
                      className="rounded-[2rem] border border-slate-200 bg-slate-50 p-5"
                    >
                      <h3 className="text-lg font-semibold text-slate-950">{benefit.title}</h3>
                      <Text className="mt-2 text-sm leading-6 text-slate-600">
                        {benefit.description}
                      </Text>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
            <FadeIn>
              <Card className="rounded-[2rem] border-slate-200 p-8">
                <div className="flex flex-col gap-6">
                  <div className="flex flex-wrap items-center gap-4">
                    <Avatar alt="Dr. Syed Gohar Abbas Gillani" size="lg" />
                    <div>
                      <h3 className="text-xl font-semibold text-slate-950">
                        Dr. Syed Gohar Abbas Gillani
                      </h3>
                      <Text className="mt-2 text-sm text-slate-600">
                        Founder & Dental Care Lead
                      </Text>
                    </div>
                  </div>
                  <div className="space-y-4 rounded-[1.75rem] bg-slate-100 p-6">
                    <Text className="text-sm leading-7 text-slate-700">
                      Dr. Gillani leads Anas Dental Services with over 15 years of experience in
                      restorative and cosmetic dentistry. His patient-first approach focuses on calm
                      treatment experiences, clear guidance, and long-term oral wellness.
                    </Text>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-3xl bg-white p-4 shadow-sm">
                        <Text className="text-sm font-semibold text-slate-950">
                          Years of experience
                        </Text>
                        <Text className="mt-2 text-3xl font-semibold text-brand">15+</Text>
                      </div>
                      <div className="rounded-3xl bg-white p-4 shadow-sm">
                        <Text className="text-sm font-semibold text-slate-950">Qualifications</Text>
                        <Text className="mt-2 text-3xl font-semibold text-brand">BDS</Text>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </FadeIn>
          </div>
        </Container>
      </Section>

      <Section className="py-16 lg:py-20" id="gallery">
        <Container size="xl">
          <FadeIn>
            <Card className="overflow-hidden rounded-[2rem] border-brand-200 bg-brand/5 p-10 text-center shadow-soft">
              <div className="mx-auto max-w-2xl">
                <Text className="text-sm uppercase tracking-[0.3em] text-brand-soft">
                  Clinic gallery
                </Text>
                <Heading as="h2" size="lg" className="mt-4 leading-tight">
                  See the clinic atmosphere and real patient results
                </Heading>
                <Text className="mt-6 text-base leading-7 text-slate-700">
                  Browse before-and-after previews and the calm, modern treatment environment at
                  Anas Dental Services.
                </Text>
                <Link
                  href="/gallery"
                  className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-base font-medium text-white shadow-sm transition duration-200 hover:bg-brand-700"
                >
                  Visit the gallery <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Card>
          </FadeIn>
        </Container>
      </Section>

      <Section className="py-16 lg:py-20" id="appointment">
        <Container size="xl">
          <FadeIn>
            <Card className="overflow-hidden rounded-[2rem] border border-brand-200 bg-brand/5 p-10 text-slate-950 shadow-soft">
              <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-brand-soft">
                    Ready for your consultation?
                  </p>
                  <Heading as="h2" size="lg" className="mt-4 max-w-2xl leading-tight">
                    Book your premium dental appointment today.
                  </Heading>
                  <Text className="mt-6 max-w-2xl text-base leading-7 text-slate-700">
                    Schedule a calm, personalized visit with clear guidance and modern comfort. New
                    patient appointments and follow-up care are both welcome.
                  </Text>
                </div>
                <div className="flex flex-col gap-4">
                  <BookCta variant="primary" size="lg" />
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => (window.location.href = 'tel:03036400032')}
                  >
                    Call 0303-6400032
                  </Button>
                </div>
              </div>
            </Card>
          </FadeIn>
        </Container>
      </Section>

      <Section className="bg-white py-16 lg:py-20" id="faq">
        <Container size="xl">
          <FadeIn>
            <SectionTitle
              label="FAQ"
              headline="Common patient questions with clear, simple answers"
              description="Everything you need to know about appointments, treatments, and clinic policies."
            />
          </FadeIn>
          <FadeIn className="mt-12">
            <div className="max-w-4xl">
              <Accordion
                multiple
                items={faqs.map((item, index) => ({
                  value: `faq-${index}`,
                  title: item.question,
                  content: item.answer,
                }))}
              />
            </div>
          </FadeIn>
        </Container>
      </Section>

      <Section className="py-16 lg:py-20" id="contact">
        <Container size="xl">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <FadeIn>
              <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 shadow-soft">
                <div className="space-y-4">
                  <Text className="text-sm uppercase tracking-[0.3em] text-brand-soft">
                    Contact & location
                  </Text>
                  <Heading as="h2" size="md" className="max-w-xl leading-tight text-slate-950">
                    Your private dental clinic near Retti Gun Road, Lahore.
                  </Heading>
                  <Text className="text-base leading-7 text-slate-600">
                    Visit us near KM Boys &amp; Girls Hostel on Retti Gun Road, Lahore. Call ahead
                    or send a message, and our team will help you choose the best appointment time.
                  </Text>
                  <div className="mt-6 space-y-3 rounded-[1.75rem] border border-slate-200 bg-white p-6">
                    <div className="flex items-center gap-3 text-slate-700">
                      <MapPin className="h-5 w-5 text-brand" />
                      <span>Near KM Boys &amp; Girls Hostel, Retti Gun Road, Lahore</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-700">
                      <Clock3 className="h-5 w-5 text-brand" />
                      <span>
                        {CLINIC_HOURS_DEFAULT.daysLabel}, {CLINIC_HOURS_DEFAULT.hoursLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-700">
                      <Phone className="h-5 w-5 text-brand" />
                      <span>0303-6400032</span>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
            <FadeIn>
              <Card className="rounded-[2rem] border-slate-200 p-8">
                <div className="flex flex-col items-center justify-center gap-4 rounded-[1.75rem] bg-slate-50 p-10 text-center">
                  <MapPin className="h-10 w-10 text-brand" />
                  <p className="text-lg font-semibold text-slate-950">Visit the clinic</p>
                  <p className="text-sm leading-6 text-slate-600">
                    Near KM Boys &amp; Girls Hostel, Retti Gun Road, Lahore
                  </p>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=KM+Boys+%26+Girls+Hostel+Retti+Gun+Road+Lahore"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition duration-200 hover:bg-brand-700"
                  >
                    Get directions <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </Card>
            </FadeIn>
          </div>
        </Container>
      </Section>

      <footer className="border-t border-slate-200 bg-white py-10">
        <Container size="xl">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">Anas Dental Services</h2>
              <Text className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
                A refined dental clinic experience in Lahore. Reach us by phone, email, or visit the
                clinic for personalized care.
              </Text>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[2rem] bg-slate-50 p-6">
                <Text className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-soft">
                  Contact
                </Text>
                <div className="mt-4 space-y-2 text-sm text-slate-700">
                  <a href="tel:03036400032" className="block hover:text-brand">
                    0303-6400032
                  </a>
                  <a href="mailto:anasdentalservices7@gmail.com" className="block hover:text-brand">
                    anasdentalservices7@gmail.com
                  </a>
                </div>
              </div>
              <div className="rounded-[2rem] bg-slate-50 p-6">
                <Text className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-soft">
                  Address
                </Text>
                <Text className="mt-4 block text-sm leading-7 text-slate-700">
                  Near KM Boys & Girls Hostel, Retti Gun Road, Lahore
                </Text>
              </div>
            </div>
          </div>
          <div
            className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-500"
            suppressHydrationWarning
          >
            © {new Date().getFullYear()} Anas Dental Services. All rights reserved.
          </div>
        </Container>
      </footer>
    </main>
  );
}
