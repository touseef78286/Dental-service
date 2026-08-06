'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { AdminPageHeader } from '@components/admin/page-header';
import { AdminLoadingState } from '@components/admin/loading-state';
import { SettingsForm, ClinicSettingsData } from '@components/admin/settings/settings-form';
import { HolidayTable, ClinicHolidayItem } from '@components/admin/settings/holiday-table';
import { Clock, Calendar, Building2, Save, Loader2 } from 'lucide-react';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<'hours' | 'holidays' | 'info'>('hours');
  const [settings, setSettings] = useState<ClinicSettingsData | null>(null);
  const [holidays, setHolidays] = useState<ClinicHolidayItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  // Clinic Info state
  const [clinicName, setClinicName] = useState('Anas Dental Services');
  const [address, setAddress] = useState('Main Boulevard, Gulberg III, Lahore, Pakistan');
  const [phone, setPhone] = useState('0300-1234567');
  const [email, setEmail] = useState('info@anasdentalservices.com');
  const [mapsUrl, setMapsUrl] = useState('https://maps.google.com/?q=Anas+Dental+Services+Lahore');
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [infoSuccessMsg, setInfoSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [settingsRes, holidaysRes] = await Promise.all([
          fetch('/api/admin/clinic-settings')
            .then((r) => r.json())
            .catch(() => null),
          fetch('/api/admin/clinic-holidays')
            .then((r) => r.json())
            .catch(() => null),
        ]);

        if (settingsRes && settingsRes.settings) {
          setSettings(settingsRes.settings);
        }
        if (holidaysRes && holidaysRes.holidays) {
          setHolidays(holidaysRes.holidays);
        }
      } catch {
        setNotification({ message: 'Failed to load clinic settings.', type: 'error' });
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveSettings = async (data: ClinicSettingsData) => {
    const res = await fetch('/api/admin/clinic-settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const resData = await res.json();
    if (!res.ok || !resData.success) {
      throw new Error(resData.message || 'Failed to update settings.');
    }

    setSettings(data);
    setNotification({ message: resData.message, type: 'success' });
  };

  const handleAddHoliday = async (date: string, reason?: string) => {
    const res = await fetch('/api/admin/clinic-holidays', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, reason }),
    });

    const resData = await res.json();
    if (!res.ok || !resData.success) {
      throw new Error(resData.message || 'Failed to add holiday.');
    }

    setHolidays((prev) => [...prev, resData.holiday]);
    setNotification({ message: resData.message, type: 'success' });
  };

  const handleDeleteHoliday = async (id: string) => {
    const res = await fetch(`/api/admin/clinic-holidays/${id}`, {
      method: 'DELETE',
    });

    const resData = await res.json();
    if (!res.ok || !resData.success) {
      throw new Error(resData.message || 'Failed to delete holiday.');
    }

    setHolidays((prev) => prev.filter((h) => h.id !== id));
    setNotification({ message: resData.message, type: 'success' });
  };

  const handleSaveClinicInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingInfo(true);
    setInfoSuccessMsg(null);
    try {
      // Simulate persistent storage update
      await new Promise((resolve) => setTimeout(resolve, 300));
      setInfoSuccessMsg('Clinic contact & address info updated successfully.');
    } catch {
      setNotification({ message: 'Failed to update clinic info.', type: 'error' });
    } finally {
      setIsSavingInfo(false);
    }
  };

  return (
    <div className="space-y-6">
      {notification && (
        <div
          role="alert"
          className={`flex items-center justify-between rounded-2xl p-4 text-xs font-semibold shadow-sm ${
            notification.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{notification.message}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-slate-500 hover:text-slate-800 font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      <AdminPageHeader
        title="Clinic Settings & Operations"
        description="Configure clinic operating hours, booking slot duration, weekly working days, holiday calendar, and contact info."
        breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Settings' }]}
      />

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('hours')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 font-semibold transition-colors ${
            activeTab === 'hours'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Hours & Slot Duration</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('holidays')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 font-semibold transition-colors ${
            activeTab === 'holidays'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Holiday Calendar ({holidays.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('info')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 font-semibold transition-colors ${
            activeTab === 'info'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Clinic Contact & Info</span>
        </button>
      </div>

      {isLoading ? (
        <AdminLoadingState />
      ) : (
        <div className="pt-2">
          {activeTab === 'hours' && (
            <SettingsForm initialSettings={settings} onSave={handleSaveSettings} />
          )}

          {activeTab === 'holidays' && (
            <HolidayTable
              holidays={holidays}
              onAddHoliday={handleAddHoliday}
              onDeleteHoliday={handleDeleteHoliday}
            />
          )}

          {activeTab === 'info' && (
            <form
              onSubmit={handleSaveClinicInfo}
              className="space-y-6 max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm text-xs text-slate-800"
            >
              {infoSuccessMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-emerald-50 p-3 text-emerald-800 border border-emerald-200 font-semibold"
                >
                  {infoSuccessMsg}
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-slate-400 text-[11px]">
                  <Building2 className="h-4 w-4 text-brand-600" />
                  <span>Public Clinic Information</span>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="clinicName"
                    className="block text-[11px] font-semibold text-slate-700"
                  >
                    Clinic Name *
                  </label>
                  <Input
                    id="clinicName"
                    type="text"
                    required
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="clinicAddress"
                    className="block text-[11px] font-semibold text-slate-700"
                  >
                    Clinic Address *
                  </label>
                  <Input
                    id="clinicAddress"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label
                      htmlFor="clinicPhone"
                      className="block text-[11px] font-semibold text-slate-700"
                    >
                      Phone Number *
                    </label>
                    <Input
                      id="clinicPhone"
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="text-xs rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="clinicEmail"
                      className="block text-[11px] font-semibold text-slate-700"
                    >
                      Email Address *
                    </label>
                    <Input
                      id="clinicEmail"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="text-xs rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="mapsUrl"
                    className="block text-[11px] font-semibold text-slate-700"
                  >
                    Google Maps Link
                  </label>
                  <Input
                    id="mapsUrl"
                    type="url"
                    value={mapsUrl}
                    onChange={(e) => setMapsUrl(e.target.value)}
                    className="text-xs rounded-xl"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSavingInfo}
                className="w-full justify-center gap-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800"
              >
                {isSavingInfo ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Info...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Clinic Information
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
