'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Drawer } from '@components/ui/drawer';
import { Button } from '@components/ui/button';
import { Input } from '@components/ui/input';
import { Badge } from '@components/ui/badge';
import { ServiceItem } from './service-table';
import { slugify } from '@lib/services/dental-service.validators';
import { Clock, DollarSign, Sparkles, AlertCircle, Loader2, Save } from 'lucide-react';

export interface ServiceDrawerProps {
  service: ServiceItem | null;
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    slug?: string;
    description: string;
    duration: number;
    price: number | null;
    displayOrder: number;
    image: string | null;
    isActive: boolean;
  }) => Promise<void>;
}

export function ServiceDrawer({ service, open, onClose, onSave }: ServiceDrawerProps) {
  const isEditing = Boolean(service);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(30);
  const [price, setPrice] = useState<string>('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [image, setImage] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (service) {
      setName(service.name);
      setSlug(service.slug);
      setDescription(service.description);
      setDuration(service.duration);
      setPrice(service.price !== null ? service.price.toString() : '');
      setDisplayOrder(service.displayOrder);
      setImage(service.image || '');
      setIsActive(service.isActive);
    } else {
      setName('');
      setSlug('');
      setDescription('');
      setDuration(30);
      setPrice('');
      setDisplayOrder(0);
      setImage('');
      setIsActive(true);
    }
    setFormError(null);
  }, [service, open]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    if (!isEditing) {
      setSlug(slugify(newName));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError(null);

    try {
      const parsedPrice = price.trim() !== '' ? parseFloat(price) : null;
      await onSave({
        id: service?.id,
        name,
        slug: slug.trim() || undefined,
        description,
        duration: Number(duration),
        price: parsedPrice,
        displayOrder: Number(displayOrder),
        image: image.trim() || null,
        isActive,
      });
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save service.';
      setFormError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="right"
      width="lg"
      title={isEditing ? `Edit ${service?.name}` : 'Create New Dental Service'}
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
        <div className="space-y-2 rounded-2xl border border-brand-200 bg-brand-50/40 p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-800">
            <Sparkles className="h-3.5 w-3.5 text-brand-600" />
            <span>Booking Wizard Card Preview</span>
          </div>
          <div className="rounded-xl bg-white p-4 border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">{name || 'Service Name'}</span>
              <Badge
                className={
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }
              >
                {isActive ? 'Active' : 'Disabled'}
              </Badge>
            </div>
            <p className="text-slate-500 text-[11px] line-clamp-2">
              {description ||
                'Comprehensive dental care description will appear here for patients during online booking.'}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
              <div className="flex items-center gap-1 text-slate-600">
                <Clock className="h-3.5 w-3.5 text-brand-600" />
                <span>{duration} mins</span>
              </div>
              <div className="flex items-center gap-1 font-bold text-slate-900">
                <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                <span>{price !== '' ? `$${parseFloat(price || '0').toFixed(2)}` : 'Varies'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="serviceName" className="block text-[11px] font-semibold text-slate-700">
              Service Name *
            </label>
            <Input
              id="serviceName"
              type="text"
              required
              value={name}
              onChange={handleNameChange}
              placeholder="e.g. Teeth Whitening & Polishing"
              className="text-xs rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="serviceSlug" className="block text-[11px] font-semibold text-slate-700">
              URL Slug * (auto-generated)
            </label>
            <Input
              id="serviceSlug"
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="teeth-whitening-polishing"
              className="text-xs rounded-xl font-mono"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="serviceDescription"
              className="block text-[11px] font-semibold text-slate-700"
            >
              Description *
            </label>
            <textarea
              id="serviceDescription"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of the dental service..."
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="serviceDuration"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Slot Duration (mins) *
              </label>
              <Input
                id="serviceDuration"
                type="number"
                required
                min={5}
                max={480}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="text-xs rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="servicePrice"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Price ($ USD)
              </label>
              <Input
                id="servicePrice"
                type="number"
                step="0.01"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Leave blank if variable"
                className="text-xs rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="displayOrder"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Display Order
              </label>
              <Input
                id="displayOrder"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="text-xs rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="serviceActiveToggle"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Visibility
              </label>
              <select
                id="serviceActiveToggle"
                value={isActive ? 'true' : 'false'}
                onChange={(e) => setIsActive(e.target.value === 'true')}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="true">Active (Visible in Booking)</option>
                <option value="false">Disabled (Soft Deactivated)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="serviceImage"
              className="block text-[11px] font-semibold text-slate-700"
            >
              Illustration Image URL
            </label>
            <Input
              id="serviceImage"
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="e.g. /images/services/whitening.svg"
              className="text-xs rounded-xl"
            />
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
              Saving Service...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEditing ? 'Save Changes' : 'Create Service'}
            </>
          )}
        </Button>
      </form>
    </Drawer>
  );
}
