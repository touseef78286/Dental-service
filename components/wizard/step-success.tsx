import * as React from 'react';
import { BookingState, ServiceData } from './appointment-wizard';
import { Button } from '@components/ui/button';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';
import { CheckCircle2, Calendar, Clock, MapPin, Phone, Mail, Copy } from 'lucide-react';
import Link from 'next/link';
import { formatAppointmentDate } from '@lib/format';
import { CLINIC_PHONE_DISPLAY, CLINIC_ADDRESS, CLINIC_EMAIL } from '@constants/clinic';

interface StepSuccessProps {
  state: BookingState;
  services: ServiceData[];
  onReset: () => void;
}

export function StepSuccess({ state, services, onReset }: StepSuccessProps) {
  const service = services.find((s) => s.id === state.serviceId);

  const displayDate = formatAppointmentDate(state.date);

  const [copied, setCopied] = React.useState(false);

  async function handleCopyNumber() {
    if (!state.appointmentNumber) return;
    try {
      await navigator.clipboard.writeText(state.appointmentNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable — ignore silently
    }
  }

  return (
    <div className="p-6 md:p-10 space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <Heading as="h2" className="text-3xl text-slate-900">
          Booking Confirmed!
        </Heading>
        <Text className="text-slate-600 max-w-md">
          Thank you, {state.patient?.name}. Your appointment has been successfully scheduled. Please
          save your appointment number below for reference.
        </Text>
      </div>

      <div className="max-w-lg mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
        <div className="text-center pb-6 border-b border-slate-200" aria-live="polite">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Appointment Number
          </p>
          <div className="flex items-center justify-center gap-3">
            <p className="text-2xl font-bold text-brand-600 font-mono tracking-tight">
              {state.appointmentNumber}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopyNumber}
              className="h-8 w-8 p-0"
              aria-label={copied ? 'Copied' : 'Copy appointment number'}
              title="Copy Appointment Number"
            >
              <Copy className={`w-4 h-4 ${copied ? 'text-emerald-500' : 'text-slate-400'}`} />
            </Button>
          </div>
          {copied && <p className="text-xs text-emerald-600 mt-1">Copied to clipboard</p>}
          <p className="text-xs text-slate-500 mt-2">Please save this number for your reference.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-slate-500 mb-1">Service</p>
            <p className="font-semibold text-slate-900">{service?.name}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Date</p>
            <p className="font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              {displayDate}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Time</p>
            <p className="font-semibold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              {state.time}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Location</p>
            <p className="font-semibold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400" />
              {CLINIC_ADDRESS}
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 space-y-3">
          <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-slate-100">
            <Phone className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-slate-900">Need to reschedule?</p>
              <p className="text-sm text-slate-600 mt-1">
                Please call us directly at <strong>{CLINIC_PHONE_DISPLAY}</strong> at least 24 hours
                in advance if you need to make changes to your appointment.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-slate-100">
            <Mail className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-slate-900">Email us</p>
              <p className="text-sm text-slate-600 mt-1">{CLINIC_EMAIL}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
        <Link href="/" passHref>
          <Button variant="outline" className="w-full sm:w-auto">
            Return to Home
          </Button>
        </Link>
        <Button onClick={onReset} className="w-full sm:w-auto">
          Book Another Appointment
        </Button>
      </div>
    </div>
  );
}
