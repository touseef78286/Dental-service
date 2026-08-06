'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Button } from '@components/ui/button';
import { Input } from '@components/ui/input';
import { Clock, Calendar, Save, Loader2, AlertCircle } from 'lucide-react';

const DAYS_OF_WEEK = [
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
  { id: 0, label: 'Sun' },
];

export interface ClinicSettingsData {
  openTime: string;
  closeTime: string;
  slotDuration: number;
  workingDays: number[];
}

export interface SettingsFormProps {
  initialSettings: ClinicSettingsData | null;
  onSave: (settings: ClinicSettingsData) => Promise<void>;
}

export function SettingsForm({ initialSettings, onSave }: SettingsFormProps) {
  const [openTime, setOpenTime] = useState('09:00');
  const [closeTime, setCloseTime] = useState('19:00');
  const [slotDuration, setSlotDuration] = useState(30);
  const [workingDays, setWorkingDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialSettings) {
      setOpenTime(initialSettings.openTime);
      setCloseTime(initialSettings.closeTime);
      setSlotDuration(initialSettings.slotDuration);
      setWorkingDays(initialSettings.workingDays);
    }
  }, [initialSettings]);

  const toggleDay = (dayId: number) => {
    setWorkingDays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId].sort(),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await onSave({ openTime, closeTime, slotDuration, workingDays });
      setSuccessMsg('Clinic operating hours & settings updated successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update settings.';
      setErrorMsg(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm text-xs text-slate-800"
    >
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3 text-rose-800 border border-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {successMsg && (
        <div
          role="alert"
          className="rounded-xl bg-emerald-50 p-3 text-emerald-800 border border-emerald-200 font-semibold"
        >
          {successMsg}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-slate-400 text-[11px]">
          <Clock className="h-4 w-4 text-brand-600" />
          <span>Operating Hours (PKT Time Zone)</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="openingTime" className="block text-[11px] font-semibold text-slate-700">
              Opening Time (HH:MM) *
            </label>
            <Input
              id="openingTime"
              type="time"
              required
              value={openTime}
              onChange={(e) => setOpenTime(e.target.value)}
              className="text-xs rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="closingTime" className="block text-[11px] font-semibold text-slate-700">
              Closing Time (HH:MM) *
            </label>
            <Input
              id="closingTime"
              type="time"
              required
              value={closeTime}
              onChange={(e) => setCloseTime(e.target.value)}
              className="text-xs rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="slotDuration" className="block text-[11px] font-semibold text-slate-700">
            Booking Slot Duration (Minutes) *
          </label>
          <Input
            id="slotDuration"
            type="number"
            required
            min={5}
            max={240}
            value={slotDuration}
            onChange={(e) => setSlotDuration(Number(e.target.value))}
            className="text-xs rounded-xl"
          />
          <p className="text-[11px] text-slate-500">
            Determines the time interval step for patient appointment booking availability.
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-slate-400 text-[11px]">
          <Calendar className="h-4 w-4 text-brand-600" />
          <span>Weekly Working Days</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {DAYS_OF_WEEK.map((day) => {
            const isSelected = workingDays.includes(day.id);
            return (
              <button
                type="button"
                key={day.id}
                onClick={() => toggleDay(day.id)}
                className={`rounded-xl px-4 py-2 font-semibold text-xs transition-all ${
                  isSelected
                    ? 'bg-brand-600 text-white shadow-sm ring-2 ring-brand-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {day.label}
              </button>
            );
          })}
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
            Updating Settings...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save Clinic Settings
          </>
        )}
      </Button>
    </form>
  );
}
