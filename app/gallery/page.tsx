import { Metadata } from 'next';
import { Card } from '@components/ui/card';
import { Heading } from '@components/ui/heading';
import { Section } from '@components/ui/section';
import { SiteFooter } from '@components/ui/site-footer';
import { SiteHeader } from '@components/ui/site-header';
import { Text } from '@components/ui/text';
import { Sparkles } from 'lucide-react';
import { GalleryGrid } from '@components/public/gallery-grid';
import { getActiveGalleryItems } from '@lib/public/public-content.service';

export const metadata: Metadata = {
  title: 'Gallery | Anas Dental Services',
  description:
    'A preview of the clinic atmosphere and patient care experience at Anas Dental Services.',
  alternates: { canonical: '/gallery' },
  openGraph: {
    title: 'Gallery | Anas Dental Services',
    description:
      'A preview of the clinic atmosphere and patient care experience at Anas Dental Services.',
    url: '/gallery',
    type: 'website',
    siteName: 'Anas Dental Services',
    images: [
      {
        url: '/images/og/gallery.jpg',
        width: 1200,
        height: 630,
        alt: 'Anas Dental Services gallery',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gallery | Anas Dental Services',
    description:
      'A preview of the clinic atmosphere and patient care experience at Anas Dental Services.',
    images: ['/images/og/gallery.jpg'],
  },
};

export const revalidate = 3600;

export default async function GalleryPage() {
  const galleryItems = await getActiveGalleryItems();

  return (
    <main id="main-content" className="bg-surface text-slate-950">
      <SiteHeader />
      <Section
        title="Gallery"
        description="A preview of the clinic's atmosphere and care experience."
      >
        <div className="space-y-8">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <Heading as="h1" size="xl" className="text-slate-950">
                Clinic visuals and patient experience.
              </Heading>
              <Text className="mt-6 text-base leading-7 text-slate-600">
                Browse category previews that highlight our calming treatment environment and
                comfortable patient care.
              </Text>
            </div>
            <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-brand" />
                <Text className="text-sm font-semibold text-slate-950">Lightbox-ready</Text>
              </div>
              <Text className="mt-4 text-sm leading-7 text-slate-600">
                The gallery is prepared for future lightbox integration with category filtering and
                responsive previews.
              </Text>
            </Card>
          </div>

          <GalleryGrid initialItems={galleryItems} />
        </div>
      </Section>
      <SiteFooter />
    </main>
  );
}
