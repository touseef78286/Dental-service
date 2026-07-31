'use client';

import * as React from 'react';
import { Button } from '@components/ui/button';
import { Card } from '@components/ui/card';
import { Heading } from '@components/ui/heading';
import { Input } from '@components/ui/input';
import { Section } from '@components/ui/section';
import { SiteFooter } from '@components/ui/site-footer';
import { SiteHeader } from '@components/ui/site-header';
import { Text } from '@components/ui/text';
import { Textarea } from '@components/ui/textarea';
import { PublicContactSchema } from '@lib/messages/contact-message.validators';
import { AlertCircle, CheckCircle2, Loader2, Mail, MapPin, Phone } from 'lucide-react';

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

export default function ContactPage() {
  const [formState, setFormState] = React.useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [status, setStatus] = React.useState<SubmitStatus>('idle');
  const [formError, setFormError] = React.useState<string | null>(null);

  const handleChange =
    (field: keyof typeof formState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormState((current) => ({ ...current, [field]: event.target.value }));
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    setFormError(null);
    const parsed = PublicContactSchema.safeParse({
      name: formState.name,
      email: formState.email,
      phone: formState.phone || undefined,
      message: formState.message,
    });

    if (!parsed.success) {
      setStatus('error');
      setFormError(parsed.error.issues[0]?.message ?? 'Please check the highlighted fields.');
      return;
    }

    setStatus('submitting');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        let message = 'Something went wrong. Please try again or call the clinic.';
        try {
          const body = (await response.json()) as { error?: string };
          if (body?.error) message = body.error;
        } catch {
          // keep default message
        }
        setStatus('error');
        setFormError(message);
        return;
      }

      setStatus('success');
      setFormState({ name: '', email: '', phone: '', message: '' });
    } catch {
      setStatus('error');
      setFormError('Network error. Please try again or call the clinic.');
    }
  };

  return (
    <main id="main-content" className="bg-surface text-slate-950">
      <SiteHeader />
      <Section
        title="Contact us"
        description="Get in touch with Anas Dental Services to schedule your appointment or ask about your care options."
      >
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div className="space-y-8">
            <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <div className="space-y-6">
                <Heading as="h1" size="xl" className="text-slate-950">
                  Contact the clinic
                </Heading>
                <Text className="text-base leading-7 text-slate-600">
                  Send us a message, call the clinic, or visit our location. We&apos;ll help you
                  choose the best appointment time for your needs.
                </Text>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-6">
                    <div className="flex items-center gap-3 text-brand">
                      <Phone className="h-5 w-5" />
                      <Text className="text-sm font-semibold">Phone</Text>
                    </div>
                    <Text className="mt-3 text-sm leading-7 text-slate-600">0303-6400032</Text>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-6">
                    <div className="flex items-center gap-3 text-brand">
                      <Mail className="h-5 w-5" />
                      <Text className="text-sm font-semibold">Email</Text>
                    </div>
                    <Text className="mt-3 text-sm leading-7 text-slate-600">
                      anasdentalservices7@gmail.com
                    </Text>
                  </div>
                </div>

                <div className="rounded-3xl bg-slate-50 p-6">
                  <div className="flex items-center gap-3 text-brand">
                    <MapPin className="h-5 w-5" />
                    <Text className="text-sm font-semibold">Location</Text>
                  </div>
                  <Text className="mt-3 text-sm leading-7 text-slate-600">
                    Near KM Boys & Girls Hostel, Retti Gun Road, Lahore
                  </Text>
                </div>
              </div>
            </Card>

            <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
              <div className="space-y-6">
                <Heading as="h2" size="lg" className="text-slate-950">
                  Appointment hours
                </Heading>
                <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-4">
                    <p className="font-semibold text-slate-950">Monday - Friday</p>
                    <p className="mt-2">10:00 AM - 8:00 PM</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-4">
                    <p className="font-semibold text-slate-950">Saturday</p>
                    <p className="mt-2">10:00 AM - 4:00 PM</p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => window.open('https://wa.me/923036400032', '_blank')}
                >
                  Message on WhatsApp
                </Button>
              </div>
            </Card>
          </div>

          <Card className="rounded-[2rem] border-slate-200 p-8 shadow-soft">
            <form className="space-y-6" onSubmit={handleSubmit} noValidate>
              {status === 'success' && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>Message sent successfully. Our team will get back to you soon.</p>
                </div>
              )}
              {status === 'error' && formError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>{formError}</p>
                </div>
              )}
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-900">
                  Name
                </label>
                <Input
                  id="name"
                  value={formState.name}
                  onChange={handleChange('name')}
                  placeholder="Your name"
                  required
                  autoComplete="name"
                />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-900">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  value={formState.email}
                  onChange={handleChange('email')}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-slate-900">
                  Phone <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <Input
                  id="phone"
                  value={formState.phone}
                  onChange={handleChange('phone')}
                  placeholder="0303-6400032"
                  inputMode="tel"
                  autoComplete="tel"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Formats accepted: 03XX-XXXXXXX, 03XXXXXXXXX, or +923XXXXXXXXX
                </p>
              </div>
              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-slate-900"
                >
                  Message
                </label>
                <Textarea
                  id="message"
                  value={formState.message}
                  onChange={handleChange('message')}
                  rows={6}
                  placeholder="Tell us about your request"
                  required
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={status === 'submitting'}
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  'Send message'
                )}
              </Button>
            </form>
          </Card>
        </div>
      </Section>
      <SiteFooter />
    </main>
  );
}
