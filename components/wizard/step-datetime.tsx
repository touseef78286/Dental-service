import * as React from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Info } from 'lucide-react';
import { Button } from '@components/ui/button';
import { Heading } from '@components/ui/heading';
import { Text } from '@components/ui/text';

interface SlotResult {
  time: string;
  available: boolean;
}

interface AvailabilityResult {
  date: string;
  serviceId: string;
  serviceName: string;
  openTime: string;
  closeTime: string;
  isWorkingDay: boolean;
  slots: SlotResult[];
}

interface StepDateTimeProps {
  serviceId: string;
  selectedDate: string | null;
  selectedTime: string | null;
  onSelect: (date: string, time: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function StepDateTime({
  serviceId,
  selectedDate,
  selectedTime,
  onSelect,
  onNext,
  onBack,
}: StepDateTimeProps) {
  // Calendar State
  const [currentMonth, setCurrentMonth] = React.useState(() => {
    const d = selectedDate ? new Date(selectedDate) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Availability State
  const [availability, setAvailability] = React.useState<AvailabilityResult | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(false);

  // Auto-select today if no date is selected
  React.useEffect(() => {
    if (!selectedDate) {
      // Find the next available valid date, simple fallback to today
      // Format as YYYY-MM-DD local
      // We don't auto-set time, just date so slots load
      // But wait, mutating parent state on mount without user action might be annoying.
      // Better to let user click a date.
    }
  }, [selectedDate]);

  // Fetch slots when date changes
  React.useEffect(() => {
    if (!selectedDate) return;
    let ignore = false;

    async function fetchSlots() {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(
          `/api/appointments/availability?serviceId=${serviceId}&date=${selectedDate}`,
        );
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        if (!ignore) {
          setAvailability(data);
        }
      } catch {
        if (!ignore) setError(true);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchSlots();
    return () => {
      ignore = true;
    };
  }, [selectedDate, serviceId]);

  // Calendar Helpers
  const nextMonth = () =>
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const prevMonth = () => {
    const now = new Date();
    const prev = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    // Don't allow navigating to past months
    if (
      prev.getFullYear() < now.getFullYear() ||
      (prev.getFullYear() === now.getFullYear() && prev.getMonth() < now.getMonth())
    ) {
      return;
    }
    setCurrentMonth(prev);
  };

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0,
  ).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isPastDate = (year: number, month: number, day: number) => {
    const d = new Date(year, month, day);
    return d < today;
  };

  const handleDateClick = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    onSelect(dateStr, ''); // clear time when date changes
  };

  const canGoBackMonth = !(
    currentMonth.getFullYear() === today.getFullYear() &&
    currentMonth.getMonth() === today.getMonth()
  );

  return (
    <div className="p-6 md:p-10 space-y-8 animate-in fade-in zoom-in-95 duration-300">
      <div className="text-center">
        <Heading as="h2" className="text-2xl text-slate-900 mb-2">
          Select Date & Time
        </Heading>
        <Text className="text-slate-600">Choose a convenient slot for your visit</Text>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Calendar Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg text-slate-800">
              {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex gap-2">
              <button
                onClick={prevMonth}
                disabled={!canGoBackMonth}
                aria-label="Previous month"
                className="p-3 rounded-full hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextMonth}
                aria-label="Next month"
                className="p-3 rounded-full hover:bg-slate-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="text-xs font-semibold text-slate-400 py-2">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="p-2" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isPast = isPastDate(currentMonth.getFullYear(), currentMonth.getMonth(), day);
              const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = selectedDate === dateStr;

              return (
                <button
                  key={day}
                  disabled={isPast}
                  onClick={() => handleDateClick(day)}
                  className={`
                        w-full aspect-square rounded-full flex items-center justify-center text-sm font-medium transition-all min-h-[44px]
                        ${isPast ? 'text-slate-300 cursor-not-allowed' : 'hover:bg-brand-50 hover:text-brand-700 cursor-pointer text-slate-700'}
                        ${isSelected ? 'bg-brand-600 text-white hover:bg-brand-700 hover:text-white shadow-md shadow-brand-200 font-bold' : ''}
                      `}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col min-h-[400px]">
          <h3 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-brand-500" />
            Available Times
          </h3>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {!selectedDate ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6">
                <CalendarIcon className="w-12 h-12 mb-4 opacity-20" />
                <p>Please select a date from the calendar to view available time slots.</p>
              </div>
            ) : loading ? (
              <div
                role="status"
                aria-live="polite"
                className="grid grid-cols-2 sm:grid-cols-3 gap-3"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : error ? (
              <div
                role="status"
                aria-live="polite"
                className="h-full flex flex-col items-center justify-center text-center text-rose-500 p-6"
              >
                <Info className="w-12 h-12 mb-4 opacity-50" />
                <p className="mb-4">Failed to load time slots.</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDateClick(parseInt(selectedDate.split('-')[2]))}
                >
                  Retry
                </Button>
              </div>
            ) : availability ? (
              !availability.isWorkingDay ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-6 bg-slate-50 rounded-2xl"
                >
                  <Info className="w-10 h-10 mb-3 text-slate-400" />
                  <p className="font-medium">Clinic is closed</p>
                  <p className="text-sm mt-1">
                    Please select another date. The clinic is closed on this day.
                  </p>
                </div>
              ) : availability.slots.length === 0 ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-6"
                >
                  <p>No time slots configured for this day.</p>
                </div>
              ) : (
                <div
                  role="status"
                  aria-live="polite"
                  className="grid grid-cols-2 sm:grid-cols-3 gap-3"
                >
                  {availability.slots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        disabled={!slot.available}
                        onClick={() => onSelect(selectedDate, slot.time)}
                        className={`
                          py-3 px-2 rounded-xl text-sm font-medium transition-all text-center border-2 min-h-[44px] min-w-[44px]
                          ${
                            !slot.available
                              ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed line-through'
                              : isSelected
                                ? 'bg-brand-500 border-brand-500 text-white shadow-md'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-brand-50'
                          }
                        `}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center max-w-5xl mx-auto pt-4 border-t border-slate-100">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onNext} disabled={!selectedDate || !selectedTime}>
          Continue
        </Button>
      </div>
    </div>
  );
}
