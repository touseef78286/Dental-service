import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CreateAppointmentSchema } from '@lib/appointments/appointment.validators';
import { PatientData } from './appointment-wizard';
import { Input } from '@components/ui/input';
import { Textarea } from '@components/ui/textarea';
import { Button } from '@components/ui/button';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';

const PatientSchema = CreateAppointmentSchema.pick({
  name: true,
  email: true,
  phone: true,
  notes: true,
});

type PatientFormValues = z.infer<typeof PatientSchema>;

interface StepPatientProps {
  initialData: PatientData | null;
  onSubmit: (data: PatientData) => void;
  onBack: () => void;
}

export function StepPatient({ initialData, onSubmit, onBack }: StepPatientProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(PatientSchema),
    defaultValues: initialData || {
      name: '',
      email: '',
      phone: '',
      notes: '',
    },
    mode: 'onTouched',
  });

  const handleFormSubmit = (data: PatientFormValues) => {
    onSubmit(data);
  };

  return (
    <div className="p-6 md:p-10 space-y-8 animate-in fade-in zoom-in-95 duration-300">
      <div className="text-center">
        <Heading as="h2" className="text-2xl text-slate-900 mb-2">
          Your Details
        </Heading>
        <Text className="text-slate-600">Please provide your contact information</Text>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <Input
            label="Full Name"
            placeholder="Dr.Zenith"
            {...register('name')}
            error={errors.name?.message}
            autoFocus
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="zenith@anasdental.com"
              {...register('email')}
              error={errors.email?.message}
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="0300-1234567"
              {...register('phone')}
              error={errors.phone?.message}
              helperText="E.g. 0300-1234567 or +923001234567"
            />
          </div>

          <Textarea
            label="Additional Notes (Optional)"
            placeholder="Any specific concerns or requests?"
            rows={4}
            {...register('notes')}
            error={errors.notes?.message}
          />
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-slate-100">
          <Button type="button" variant="ghost" onClick={onBack}>
            Back
          </Button>
          <Button type="submit" disabled={!isValid}>
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
}
