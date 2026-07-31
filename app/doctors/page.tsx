import { Metadata } from 'next';
import { Avatar } from '@components/ui/avatar';
import { Badge } from '@components/ui/badge';
import { Card } from '@components/ui/card';
import { Grid } from '@components/ui/grid';
import { Heading } from '@components/ui/heading';
import { Section } from '@components/ui/section';
import { SiteFooter } from '@components/ui/site-footer';
import { SiteHeader } from '@components/ui/site-header';
import { Text } from '@components/ui/text';
import { Award, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import { EmptyState } from '@components/public/empty-state';
import { getActiveDoctors } from '@lib/public/public-content.service';
import type { PublicDoctorDTO } from '@lib/public/public-content.dtos';

export const metadata: Metadata = {
  title: 'Our Doctors | Anas Dental Services',
  description:
    'Meet the expert team of dentists at Anas Dental Services, dedicated to providing you with the best oral healthcare.',
  alternates: { canonical: '/doctors' },
  openGraph: {
    title: 'Our Doctors | Anas Dental Services',
    description:
      'Meet the expert team of dentists at Anas Dental Services, dedicated to providing you with the best oral healthcare.',
    url: '/doctors',
    type: 'website',
    siteName: 'Anas Dental Services',
    images: [
      {
        url: '/images/og/doctors.jpg',
        width: 1200,
        height: 630,
        alt: 'Doctors at Anas Dental Services',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Doctors | Anas Dental Services',
    description:
      'Meet the expert team of dentists at Anas Dental Services, dedicated to providing you with the best oral healthcare.',
    images: ['/images/og/doctors.jpg'],
  },
};

export const revalidate = 3600;

function buildJsonLd(doctors: PublicDoctorDTO[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Doctors at Anas Dental Services',
    itemListElement: doctors.map((doctor, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Physician',
        name: doctor.name,
        ...(doctor.specialty ? { medicalSpecialty: doctor.specialty } : {}),
      },
    })),
  };
}

export default async function DoctorsPage() {
  const doctors = await getActiveDoctors();
  const lead = doctors[0] ?? null;
  const rest = doctors.slice(1);
  const jsonLd = buildJsonLd(doctors);

  return (
    <main id="main-content" className="bg-surface text-slate-950">
      <SiteHeader />
      {doctors.length > 0 ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <Section
        title="Meet the doctor"
        description="A trusted clinical leader committed to calm, professional care for every patient."
      >
        {lead ? (
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <Heading as="h1" size="xl" className="text-slate-950">
                {lead.name}
              </Heading>
              {lead.specialty ? (
                <Text className="mt-3 text-base font-medium text-brand">{lead.specialty}</Text>
              ) : null}
              <Text className="mt-6 text-base leading-7 text-slate-600">
                {lead.bio ??
                  `${lead.name} is dedicated to calm, professional, and patient-centered dental care.`}
              </Text>
            </div>
            <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <div className="flex items-center gap-4">
                <Avatar alt={lead.name} src={lead.image ?? undefined} size="lg" />
                <div>
                  <Badge>Lead dentist</Badge>
                  <Heading as="h2" size="md" className="mt-4">
                    Clinical leadership
                  </Heading>
                </div>
              </div>
              <div className="mt-8 space-y-4">
                {lead.qualifications ? (
                  <div className="rounded-[1.75rem] bg-slate-50 p-5">
                    <Text className="text-sm font-semibold text-slate-950">Qualifications</Text>
                    <Text className="mt-2 text-sm leading-7 text-slate-600">
                      {lead.qualifications}
                    </Text>
                  </div>
                ) : null}
                <div className="rounded-[1.75rem] bg-slate-50 p-5">
                  <Text className="text-sm font-semibold text-slate-950">Experience</Text>
                  <Text className="mt-2 text-lg font-semibold text-brand">
                    {lead.yearsOfExperience != null
                      ? `${lead.yearsOfExperience}+ years`
                      : 'Experienced care'}
                  </Text>
                </div>
                <div className="rounded-[1.75rem] bg-slate-50 p-5">
                  <Text className="text-sm font-semibold text-slate-950">Care style</Text>
                  <Text className="mt-2 text-sm leading-7 text-slate-600">
                    Gentle, patient-centered, and transparent.
                  </Text>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <EmptyState
            title="Doctor profiles coming soon"
            message="Our team of dental professionals is being finalized and will be listed here shortly."
          />
        )}
      </Section>

      {rest.length > 0 ? (
        <Section
          title="Our team"
          description="The specialists and staff who support your care every step of the way."
        >
          <Grid columns="3" gap="lg">
            {rest.map((doctor) => (
              <Card key={doctor.slug} className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
                <div className="flex items-center gap-4">
                  <Avatar alt={doctor.name} src={doctor.image ?? undefined} size="lg" />
                  <div>
                    <Heading as="h2" size="sm" className="text-slate-950">
                      {doctor.name}
                    </Heading>
                    {doctor.specialty ? (
                      <Text className="mt-1 text-sm text-slate-600">{doctor.specialty}</Text>
                    ) : null}
                  </div>
                </div>
                {doctor.bio ? (
                  <Text className="mt-4 text-sm leading-7 text-slate-600">{doctor.bio}</Text>
                ) : null}
                {doctor.yearsOfExperience != null ? (
                  <div className="mt-4 rounded-[1.75rem] bg-slate-50 p-4">
                    <Text className="text-sm font-semibold text-slate-950">Experience</Text>
                    <Text className="mt-1 text-base font-semibold text-brand">
                      {doctor.yearsOfExperience}+ years
                    </Text>
                  </div>
                ) : null}
              </Card>
            ))}
          </Grid>
        </Section>
      ) : null}

      <Section
        title="Qualifications"
        description="Training and academic credentials for professional, modern dental care."
      >
        <Grid columns="3" gap="lg">
          {[
            {
              title: 'Bachelor of Dental Surgery',
              icon: <GraduationCap className="h-5 w-5 text-brand" />,
            },
            {
              title: 'Advanced restorative training',
              icon: <ShieldCheck className="h-5 w-5 text-brand" />,
            },
            {
              title: 'Cosmetic and aesthetic dentistry',
              icon: <Sparkles className="h-5 w-5 text-brand" />,
            },
          ].map((item) => (
            <Card key={item.title} className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-brandSoft/10">
                {item.icon}
              </div>
              <h3 className="mt-6 text-xl font-semibold text-slate-950">{item.title}</h3>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section
        title="Certifications"
        description="Credentials and professional memberships that support quality care."
      >
        <Grid columns="3" gap="lg">
          {[
            'Professional license in dentistry',
            'Continuing education in restorative care',
            'Membership in local dental associations',
          ].map((item) => (
            <Card key={item} className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <div className="flex items-center gap-3 text-brand">
                <Award className="h-5 w-5" />
                <h3 className="text-lg font-semibold text-slate-950">{item}</h3>
              </div>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section
        title="Professional experience"
        description="A track record of dependable, private dental care for families and individuals."
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
            <Text className="text-base leading-7 text-slate-600">
              Our clinicians work with patients across Lahore, focusing on restorative treatments,
              cosmetic enhancements, and preventive hygiene programs.
            </Text>
            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              <li>Trusted private clinic appointments with a calm atmosphere</li>
              <li>Family-centered preventive care and ongoing follow-up</li>
              <li>Cosmetic consultations with detailed smile planning</li>
            </ul>
          </Card>
          {doctors.length <= 1 ? (
            <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <p className="text-sm uppercase tracking-[0.3em] text-brand-soft">Placeholder</p>
              <Heading as="h2" size="md" className="mt-4 text-slate-950">
                More team profiles coming soon
              </Heading>
              <Text className="mt-4 text-sm leading-7 text-slate-600">
                Additional provider profiles and team details will be added once they are available.
              </Text>
            </Card>
          ) : (
            <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <Heading as="h2" size="md" className="text-slate-950">
                A growing team
              </Heading>
              <Text className="mt-4 text-sm leading-7 text-slate-600">
                {doctors.length} clinicians currently support care at Anas Dental Services.
              </Text>
            </Card>
          )}
        </div>
      </Section>
      <SiteFooter />
    </main>
  );
}
