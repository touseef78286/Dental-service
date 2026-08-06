'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { StepService } from './step-service';
import { StepDateTime } from './step-datetime';
import { StepPatient } from './step-patient';
import { StepReview } from './step-review';
import { StepSuccess } from './step-success';

export interface ServiceData {
  id: string;
  slug: string;
  name: string;
  description: string;
  duration: number;
  price: number | null;
  image: string | null;
}

export interface PatientData {
  name: string;
  email: string;
  phone: string;
  notes?: string;
}

export interface BookingState {
  serviceId: string | null;
  date: string | null; // YYYY-MM-DD
  time: string | null; // HH:MM
  patient: PatientData | null;
  appointmentNumber?: string;
}

interface AppointmentWizardProps {
  services: ServiceData[];
  initialServiceSlug?: string;
}

const STORAGE_KEY = 'ads-booking-state';

const STEP_LABELS = ['Service', 'Date & Time', 'Details', 'Review'];

const initialBookingState: BookingState = {
  serviceId: null,
  date: null,
  time: null,
  patient: null,
};

export function AppointmentWizard({ services, initialServiceSlug }: AppointmentWizardProps) {
  const [isMounted, setIsMounted] = React.useState(false);
  const [step, setStep] = React.useState<number>(1);
  const [state, setState] = React.useState<BookingState>(initialBookingState);

  // Load from session storage
  React.useEffect(() => {
    setIsMounted(true);
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Only load if we haven't completed
        if (!parsed.appointmentNumber) {
          setState(parsed.state || initialBookingState);
          setStep(parsed.step || 1);
        }
      } catch {
        // ignore
      }
    } else if (initialServiceSlug) {
      // Find service by slug if passed in via deep link
      const srv = services.find((s) => s.slug === initialServiceSlug);
      if (srv) {
        setState((prev) => ({ ...prev, serviceId: srv.id }));
        setStep(2); // Jump to date selection
      }
    }
  }, [initialServiceSlug, services]);

  // Save to session storage
  React.useEffect(() => {
    if (isMounted && !state.appointmentNumber) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ state, step }));
    }
  }, [state, step, isMounted]);

  // Focus the new step heading after every step transition
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = contentRef.current;
    if (!container) return;

    const raf = requestAnimationFrame(() => {
      const heading = container.querySelector<HTMLElement>('[role="heading"], h1, h2, h3');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus();
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [step]);

  const updateState = (updates: Partial<BookingState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 5));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const resetWizard = () => {
    setState(initialBookingState);
    setStep(1);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const goToDateTimeStep = () => {
    updateState({ time: null });
    setStep(2);
  };

  const steps = STEP_LABELS;

  // Announce step changes to screen readers
  const [announcement, setAnnouncement] = React.useState('');

  React.useEffect(() => {
    if (isMounted) {
      setAnnouncement(`Step ${step} of 4: ${steps[step - 1]}`);
    }
  }, [step, isMounted, steps]);

  if (!isMounted) return null; // Avoid hydration mismatch

  // Wizard Steps rendering
  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <StepService
            services={services}
            selectedServiceId={state.serviceId}
            onSelect={(id) => {
              updateState({ serviceId: id, date: null, time: null }); // Reset date/time on service change
              nextStep();
            }}
          />
        );
      case 2:
        return (
          <StepDateTime
            serviceId={state.serviceId!}
            selectedDate={state.date}
            selectedTime={state.time}
            onSelect={(date, time) => {
              updateState({ date, time });
            }}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 3:
        return (
          <StepPatient
            initialData={state.patient}
            onSubmit={(patient) => {
              updateState({ patient });
              nextStep();
            }}
            onBack={prevStep}
          />
        );
      case 4:
        return (
          <StepReview
            state={state}
            services={services}
            onSuccess={(appointmentNumber) => {
              updateState({ appointmentNumber });
              sessionStorage.removeItem(STORAGE_KEY);
              nextStep();
            }}
            onBack={prevStep}
            onRetryBooking={goToDateTimeStep}
          />
        );
      case 5:
        return <StepSuccess state={state} services={services} onReset={resetWizard} />;
      default:
        return null;
    }
  };
  // const steps = ['Service', 'Date & Time', 'Details', 'Review']; // moved up

  return (
    <div className="flex flex-col w-full min-h-[500px]">
      {/* Screen reader announcement for step changes */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
      {step < 5 && (
        <div className="px-6 pt-8 pb-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between mb-4">
            {steps.map((label, i) => (
              <div key={label} className="flex flex-col items-center flex-1 relative">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold z-10 transition-colors duration-300 ${
                    step > i + 1
                      ? 'bg-brand-500 text-white'
                      : step === i + 1
                        ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span
                  className={`mt-2 text-xs font-medium hidden sm:block ${
                    step >= i + 1 ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {label}
                </span>
                {i < steps.length - 1 && (
                  <div
                    className={`absolute top-4 left-[50%] w-full h-[2px] -z-10 ${
                      step > i + 1 ? 'bg-brand-500' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 relative overflow-hidden" ref={contentRef}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-full h-full"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
