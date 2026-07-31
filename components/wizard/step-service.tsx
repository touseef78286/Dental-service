import * as React from 'react';
import { Clock } from 'lucide-react';
import { ServiceData } from './appointment-wizard';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';

interface StepServiceProps {
  services: ServiceData[];
  selectedServiceId: string | null;
  onSelect: (id: string) => void;
}

export function StepService({ services, selectedServiceId, onSelect }: StepServiceProps) {
  return (
    <div className="p-6 md:p-10 space-y-8 animate-in fade-in zoom-in-95 duration-300">
      <div className="text-center">
        <Heading as="h2" className="text-2xl text-slate-900 mb-2">
          What can we help you with?
        </Heading>
        <Text className="text-slate-600">Select a dental service to continue</Text>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
        {services.map((service) => {
          const isSelected = selectedServiceId === service.id;
          return (
            <button
              key={service.id}
              onClick={() => onSelect(service.id)}
              className={`text-left p-5 rounded-2xl border-2 transition-all duration-200 group relative ${
                isSelected
                  ? 'border-brand-500 bg-brand-50 shadow-md ring-4 ring-brand-50'
                  : 'border-slate-200 bg-white hover:border-brand-300 hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <h3
                  className={`text-lg font-bold ${isSelected ? 'text-brand-900' : 'text-slate-800 group-hover:text-brand-700'}`}
                >
                  {service.name}
                </h3>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-brand-500 bg-brand-500' : 'border-slate-300'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </div>

              <Text className="text-sm text-slate-600 line-clamp-2 mb-4">
                {service.description}
              </Text>

              <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-full">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{service.duration} min</span>
                </div>
                {/* Optional price display, only if price is present and we want to show it. MVP may omit this if pricing varies. */}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
