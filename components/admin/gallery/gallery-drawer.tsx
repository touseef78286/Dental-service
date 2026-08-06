'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Drawer } from '@components/ui/drawer';
import { Button } from '@components/ui/button';
import { Input } from '@components/ui/input';
import { AdminGalleryItem } from './gallery-table';
import { AlertCircle, Loader2, Save, Layers, Image as ImageIcon } from 'lucide-react';

function isRemoteImage(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export interface GalleryDrawerProps {
  item: AdminGalleryItem | null;
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    category: string;
    imageUrl: string;
    beforeUrl?: string | null;
    caption?: string | null;
    altText: string;
    displayOrder: number;
    isActive: boolean;
  }) => Promise<void>;
}

export function GalleryDrawer({ item, open, onClose, onSave }: GalleryDrawerProps) {
  const isEditing = Boolean(item);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cosmetic');
  const [imageUrl, setImageUrl] = useState('');
  const [beforeUrl, setBeforeUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [altText, setAltText] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (item) {
      setTitle(item.title);
      setCategory(item.category);
      setImageUrl(item.imageUrl);
      setBeforeUrl(item.beforeUrl || '');
      setCaption(item.caption || '');
      setAltText(item.altText);
      setDisplayOrder(item.displayOrder);
      setIsActive(item.isActive);
    } else {
      setTitle('');
      setCategory('Cosmetic');
      setImageUrl('');
      setBeforeUrl('');
      setCaption('');
      setAltText('');
      setDisplayOrder(0);
      setIsActive(true);
    }
    setFormError(null);
  }, [item, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError(null);

    try {
      await onSave({
        id: item?.id,
        title,
        category,
        imageUrl,
        beforeUrl: beforeUrl.trim() || null,
        caption: caption.trim() || null,
        altText,
        displayOrder: Number(displayOrder),
        isActive,
      });
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save gallery item.';
      setFormError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const isBeforeAfterCase = Boolean(beforeUrl.trim());

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="right"
      width="lg"
      title={
        isEditing ? `Edit Gallery Item — ${item?.title}` : 'Add Gallery Item / Before & After Case'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6 text-xs text-slate-800">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3 text-rose-800 border border-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <p className="leading-snug">{formError}</p>
          </div>
        )}

        {/* Live Preview Card */}
        <div className="space-y-2">
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Live Showcase Preview
          </label>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-bold text-brand-800 text-[10px]">
                {category || 'General'}
              </span>
              {isBeforeAfterCase && (
                <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700 text-[10px]">
                  <Layers className="h-3 w-3" /> Before / After Pair
                </span>
              )}
            </div>

            <div className={`grid gap-2 ${isBeforeAfterCase ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {isBeforeAfterCase && (
                <div className="relative h-32 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center">
                  <span className="absolute top-2 left-2 rounded bg-slate-900/80 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                    Before
                  </span>
                  {beforeUrl ? (
                    <Image
                      src={beforeUrl}
                      alt="Before preview"
                      fill
                      sizes="160px"
                      unoptimized={isRemoteImage(beforeUrl)}
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-slate-400" />
                  )}
                </div>
              )}

              <div className="relative h-32 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center">
                {isBeforeAfterCase && (
                  <span className="absolute top-2 left-2 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                    After
                  </span>
                )}
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={altText || 'Preview'}
                    fill
                    sizes="160px"
                    unoptimized={isRemoteImage(imageUrl)}
                    className="object-cover"
                  />
                ) : (
                  <ImageIcon className="h-6 w-6 text-slate-400" />
                )}
              </div>
            </div>

            <div>
              <p className="font-bold text-slate-900 text-sm">{title || 'Case Title'}</p>
              <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                {caption || 'Treatment description and clinical notes...'}
              </p>
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="galleryTitle"
              className="block text-[11px] font-semibold text-slate-700"
            >
              Case / Image Title *
            </label>
            <Input
              id="galleryTitle"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full Arch Dental Implant Transformation"
              className="text-xs rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="galleryCategory"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Category *
              </label>
              <select
                id="galleryCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="Cosmetic">Cosmetic Dentistry</option>
                <option value="Implants">Dental Implants</option>
                <option value="Orthodontics">Orthodontics / Braces</option>
                <option value="Restorative">Restorative Dentistry</option>
                <option value="General">General Dentistry</option>
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="galleryAltText"
                className="block text-[11px] font-semibold text-slate-700"
              >
                SEO Alt Text * (Accessibility)
              </label>
              <Input
                id="galleryAltText"
                type="text"
                required
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Descriptive image text for screen readers"
                className="text-xs rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="galleryImageUrl"
              className="block text-[11px] font-semibold text-slate-700"
            >
              Main Image URL / &quot;After&quot; Treatment Image URL *
            </label>
            <Input
              id="galleryImageUrl"
              type="text"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="e.g. /images/gallery/implants-after.jpg"
              className="text-xs rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="galleryBeforeUrl"
              className="block text-[11px] font-semibold text-slate-700"
            >
              Optional &quot;Before&quot; Image URL (for Before/After Cases)
            </label>
            <Input
              id="galleryBeforeUrl"
              type="text"
              value={beforeUrl}
              onChange={(e) => setBeforeUrl(e.target.value)}
              placeholder="e.g. /images/gallery/implants-before.jpg (leave blank for standard image)"
              className="text-xs rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="galleryCaption"
              className="block text-[11px] font-semibold text-slate-700"
            >
              Clinical Caption / Case Description
            </label>
            <textarea
              id="galleryCaption"
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Detailed treatment notes, patient outcome, and procedure duration..."
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="galleryDisplayOrder"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Display Order
              </label>
              <Input
                id="galleryDisplayOrder"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="text-xs rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="galleryActiveToggle"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Status
              </label>
              <select
                id="galleryActiveToggle"
                value={isActive ? 'true' : 'false'}
                onChange={(e) => setIsActive(e.target.value === 'true')}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="true">Active (Published)</option>
                <option value="false">Disabled (Hidden)</option>
              </select>
            </div>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSaving}
          className="w-full justify-center gap-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Gallery Item...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEditing ? 'Save Changes' : 'Publish Gallery Item'}
            </>
          )}
        </Button>
      </form>
    </Drawer>
  );
}
