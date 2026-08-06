'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Drawer } from '@components/ui/drawer';
import { Button } from '@components/ui/button';
import { Input } from '@components/ui/input';
import { AdminDoctorItem } from './doctor-table';
import { Role } from '@prisma/client';
import { AlertCircle, Loader2, Save, UserCheck } from 'lucide-react';

export interface DoctorDrawerProps {
  doctor: AdminDoctorItem | null;
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    email: string;
    password?: string;
    role: Role;
    specialty?: string;
    qualifications?: string;
    yearsOfExperience?: number | null;
    bio?: string;
    image?: string | null;
    displayOrder: number;
    isActive: boolean;
  }) => Promise<void>;
}

export function DoctorDrawer({ doctor, open, onClose, onSave }: DoctorDrawerProps) {
  const isEditing = Boolean(doctor);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.DOCTOR);
  const [specialty, setSpecialty] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState<string>('');
  const [bio, setBio] = useState('');
  const [image, setImage] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (doctor) {
      setName(doctor.name);
      setEmail(doctor.email);
      setPassword('');
      setRole(doctor.role);
      setSpecialty(doctor.specialty || '');
      setQualifications(doctor.qualifications || '');
      setYearsOfExperience(
        doctor.yearsOfExperience !== null ? doctor.yearsOfExperience.toString() : '',
      );
      setBio(doctor.bio || '');
      setImage(doctor.image || '');
      setDisplayOrder(doctor.displayOrder);
      setIsActive(doctor.isActive);
    } else {
      setName('');
      setEmail('');
      setPassword('');
      setRole(Role.DOCTOR);
      setSpecialty('');
      setQualifications('');
      setYearsOfExperience('');
      setBio('');
      setImage('');
      setDisplayOrder(0);
      setIsActive(true);
    }
    setFormError(null);
  }, [doctor, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError(null);

    try {
      const exp = yearsOfExperience.trim() !== '' ? parseInt(yearsOfExperience, 10) : null;
      await onSave({
        id: doctor?.id,
        name,
        email,
        password: password.trim() || undefined,
        role,
        specialty: specialty.trim() || undefined,
        qualifications: qualifications.trim() || undefined,
        yearsOfExperience: exp,
        bio: bio.trim() || undefined,
        image: image.trim() || null,
        displayOrder: Number(displayOrder),
        isActive,
      });
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save doctor profile.';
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
      title={isEditing ? `Edit Profile — ${doctor?.name}` : 'Create Doctor / Staff Account'}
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

        {/* Profile Card Header */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white font-bold text-base uppercase">
            {name ? name.slice(0, 2) : <UserCheck className="h-6 w-6" />}
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">{name || 'Doctor / Staff Name'}</p>
            <p className="text-xs text-slate-500">{specialty || 'General Dentistry'}</p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="doctorName" className="block text-[11px] font-semibold text-slate-700">
              Full Name *
            </label>
            <Input
              id="doctorName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Sarah Ahmad"
              className="text-xs rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="doctorEmail"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Email Address *
              </label>
              <Input
                id="doctorEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarah.ahmad@anasdental.com"
                className="text-xs rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="doctorRole"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Role *
              </label>
              <select
                id="doctorRole"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value={Role.DOCTOR}>DOCTOR (Clinical Staff)</option>
                <option value={Role.ADMIN}>ADMIN (Full Admin Portal Access)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="doctorPassword"
              className="block text-[11px] font-semibold text-slate-700"
            >
              {isEditing ? 'New Password (leave blank to keep current)' : 'Account Password *'}
            </label>
            <Input
              id="doctorPassword"
              type="password"
              required={!isEditing}
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEditing ? '••••••••' : 'Minimum 8 characters'}
              className="text-xs rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="doctorSpecialty"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Clinical Specialty
              </label>
              <Input
                id="doctorSpecialty"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="e.g. Orthodontics & Implants"
                className="text-xs rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="doctorExperience"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Years of Experience
              </label>
              <Input
                id="doctorExperience"
                type="number"
                min={0}
                max={70}
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
                placeholder="e.g. 8"
                className="text-xs rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="doctorQualifications"
              className="block text-[11px] font-semibold text-slate-700"
            >
              Qualifications & Degrees
            </label>
            <Input
              id="doctorQualifications"
              type="text"
              value={qualifications}
              onChange={(e) => setQualifications(e.target.value)}
              placeholder="e.g. BDS (Gold Medalist), FCPS (Orthodontics)"
              className="text-xs rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="doctorBio" className="block text-[11px] font-semibold text-slate-700">
              Doctor Biography
            </label>
            <textarea
              id="doctorBio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Professional summary, medical background, and patient care philosophy..."
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="doctorDisplayOrder"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Display Order
              </label>
              <Input
                id="doctorDisplayOrder"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="text-xs rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="doctorActiveToggle"
                className="block text-[11px] font-semibold text-slate-700"
              >
                Status
              </label>
              <select
                id="doctorActiveToggle"
                value={isActive ? 'true' : 'false'}
                onChange={(e) => setIsActive(e.target.value === 'true')}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="true">Active (Visible on Website)</option>
                <option value="false">Disabled (Soft Deactivated)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="doctorImage" className="block text-[11px] font-semibold text-slate-700">
              Avatar Image URL / Path
            </label>
            <Input
              id="doctorImage"
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="e.g. /images/doctors/dr-sarah.jpg"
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
              Saving Doctor Account...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEditing ? 'Save Profile Changes' : 'Create Account'}
            </>
          )}
        </Button>
      </form>
    </Drawer>
  );
}
