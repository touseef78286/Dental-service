import type { Metadata } from 'next';
import './globals.css';
import { CLINIC_HOURS_FALLBACK, workingDayJsonLd } from '@lib/clinic/clinic-hours';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://anasdentalservices.com'),
  title: {
    default: 'Anas Dental Services | Premium Dental Clinic in Lahore',
    template: '%s | Anas Dental Services',
  },
  description:
    'Premium dental services in Lahore combining modern dentistry, thoughtful care, and personalized patient comfort.',
  openGraph: {
    title: 'Anas Dental Services | Premium Dental Clinic in Lahore',
    description:
      'Premium dental services in Lahore combining modern dentistry, thoughtful care, and personalized patient comfort.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://anasdentalservices.com';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DentalClinic',
    name: 'Anas Dental Services',
    image: `${baseUrl}/images/clinic.jpg`,
    '@id': baseUrl,
    url: baseUrl,
    telephone: '+923036400032',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Near KM Boys & Girls Hostel, Retti Gun Road',
      addressLocality: 'Lahore',
      addressCountry: 'PK',
    },
    openingHoursSpecification: workingDayJsonLd(CLINIC_HOURS_FALLBACK),
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-white focus:text-primary-700 focus:underline"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
