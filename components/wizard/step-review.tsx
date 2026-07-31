import * as React from 'react';
import { BookingState, ServiceData } from './appointment-wizard';
import { Button } from '@components/ui/button';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';
import { Modal } from '@components/ui/modal';
import { AlertCircle, Calendar, Clock, User, Mail, Phone, FileText } from 'lucide-react';
import { Alert } from '@components/ui/alert';
import { formatAppointmentDate } from '@lib/format';
import { PKT_OFFSET_HOURS } from '@utils/datetime';

interface StepReviewProps {
  state: BookingState;
  services: ServiceData[];
  onSuccess: (appointmentNumber: string) => void;
  onBack: () => void;
  onRetryBooking: () => void;
}

export function StepReview({
  state,
  services,
  onSuccess,
  onBack,
  onRetryBooking,
}: StepReviewProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const service = services.find((s) => s.id === state.serviceId);

  const displayDate = formatAppointmentDate(state.date);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    setShowConfirm(false);

    try {
      const pktOffset = `+${String(PKT_OFFSET_HOURS).padStart(2, '0')}:00`;
      const isoDateTime = `${state.date}T${state.time}:00${pktOffset}`;

      const payload = {
        name: state.patient!.name,
        email: state.patient!.email,
        phone: state.patient!.phone,
        serviceId: state.serviceId,
        dateTime: isoDateTime,
        notes: state.patient!.notes || '',
      };

      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.status === 409) {
        setError('This appointment slot is no longer available. Please choose another time.');
        onRetryBooking();
        return;
      }

      if (res.status === 422) {
        setError('Please check the form and fix the highlighted fields before continuing.');
        return;
      }

      if (res.status === 429) {
        setError('Too many requests. Please wait a moment and try again.');
        return;
      }

      if (!res.ok) {
        setError('Something went wrong. Please try again.');
        return;
      }

      const data = await res.json();
      onSuccess(data.appointmentNumber);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-8 animate-in fade-in zoom-in-95 duration-300">
      <div className="text-center">
        <Heading as="h2" className="text-2xl text-slate-900 mb-2">
          Review & Confirm
        </Heading>
        <Text className="text-slate-600">Please review your appointment details</Text>
      </div>

      {error && (
        <Alert variant="danger" className="max-w-2xl mx-auto">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </Alert>
      )}

      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Service Details */}
        <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Appointment Details
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-brand-100 text-brand-600 rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{service?.name}</p>
                <p className="text-slate-600 text-sm mt-1">{displayDate}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-brand-100 text-brand-600 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{state.time}</p>
                <p className="text-slate-600 text-sm mt-1">{service?.duration} minutes duration</p>
              </div>
            </div>
          </div>
        </div>

        {/* Patient Details */}
        <div className="p-6 md:p-8 space-y-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Patient Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
            <div className="flex items-center gap-3 text-slate-700">
              <User className="w-4 h-4 text-slate-400" />
              <span className="font-medium">{state.patient?.name}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <Phone className="w-4 h-4 text-slate-400" />
              <span className="font-medium">{state.patient?.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="font-medium">{state.patient?.email}</span>
            </div>
          </div>

          {state.patient?.notes && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-start gap-3 text-slate-700">
                <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                <p className="text-sm italic">{state.patient.notes}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between items-center max-w-2xl mx-auto pt-4 border-t border-slate-100">
        <Button variant="ghost" onClick={onBack} disabled={isSubmitting}>
          Back
        </Button>
        <Button onClick={() => setShowConfirm(true)} disabled={isSubmitting}>
          {isSubmitting ? 'Booking...' : 'Confirm Booking'}
        </Button>
      </div>

      <Modal open={showConfirm} onClose={() => setShowConfirm(false)} title="Confirm Appointment">
        <div className="space-y-4 py-4 text-slate-600">
          <p>
            Are you sure you want to book this appointment for <strong>{service?.name}</strong> on{' '}
            <strong>{displayDate}</strong> at <strong>{state.time}</strong>?
          </p>
          <div className="flex gap-4 justify-end pt-4">
            <Button variant="outline" onClick={() => setShowConfirm(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Yes, Book Now</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
