'use client';

import * as React from 'react';
import Image from 'next/image';
import { Button } from '@components/ui/button';
import { Card } from '@components/ui/card';
import { Grid } from '@components/ui/grid';
import { Text } from '@components/ui/text';
import { EmptyState } from '@components/public/empty-state';
import type { PublicGalleryItemDTO } from '@lib/public/public-content.dtos';

interface GalleryGridProps {
  initialItems: PublicGalleryItemDTO[];
}

const IMAGE_SIZES = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';

function isRemoteImage(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function GalleryImage({
  src,
  alt,
  label,
  priority = false,
}: {
  src: string;
  alt: string;
  label: string;
  priority?: boolean;
}) {
  return (
    <figure>
      <div className="relative aspect-[4/3] w-full bg-slate-100">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={IMAGE_SIZES}
          priority={priority}
          unoptimized={isRemoteImage(src)}
          className="object-cover"
        />
      </div>
      <figcaption className="px-4 py-3 text-sm font-medium text-slate-600">{label}</figcaption>
    </figure>
  );
}

/**
 * Client gallery grid. Receives the active items as props from the server page
 * (no API fetch) and filters them by category client-side. Category buttons are
 * real buttons with aria-pressed; cards are buttons (lightbox-ready).
 */
export function GalleryGrid({ initialItems }: GalleryGridProps) {
  const categories = React.useMemo(() => {
    const seen = new Set<string>();
    for (const item of initialItems) {
      if (item.category) seen.add(item.category);
    }
    return ['All', ...Array.from(seen)];
  }, [initialItems]);

  const [selectedCategory, setSelectedCategory] = React.useState('All');

  const filteredItems =
    selectedCategory === 'All'
      ? initialItems
      : initialItems.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3" role="group" aria-label="Filter gallery by category">
        {categories.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <Button
              key={category}
              variant={isActive ? 'primary' : 'outline'}
              aria-pressed={isActive}
              aria-controls="gallery-grid"
              onClick={() => setSelectedCategory(category)}
              className="rounded-full px-5 py-2"
            >
              {category}
            </Button>
          );
        })}
      </div>

      {filteredItems.length > 0 ? (
        <Grid columns="3" gap="lg" id="gallery-grid">
          {filteredItems.map((item) => (
            <button
              key={item.slug}
              type="button"
              aria-label={item.altText || item.title}
              data-lightbox="clinic-gallery"
              className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              <Card className="overflow-hidden rounded-[2rem] border-slate-200 p-0 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                {item.beforeUrl ? (
                  <div className="grid grid-cols-2 divide-x divide-slate-100">
                    <GalleryImage src={item.beforeUrl} alt={item.altText} label="Before" />
                    <GalleryImage src={item.imageUrl} alt={item.altText} label="After" />
                  </div>
                ) : (
                  <GalleryImage
                    src={item.imageUrl}
                    alt={item.altText}
                    label={item.title}
                    priority={item.displayOrder === 0}
                  />
                )}
                {item.caption ? (
                  <Text className="px-4 pb-4 text-sm leading-6 text-slate-500">{item.caption}</Text>
                ) : null}
              </Card>
            </button>
          ))}
        </Grid>
      ) : (
        <EmptyState
          title="No gallery items yet"
          message="Gallery previews will be listed here once published."
        />
      )}
    </div>
  );
}
