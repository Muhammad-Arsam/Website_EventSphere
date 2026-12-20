'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { AtSign, IdCard, Loader2, Mail, Phone, TriangleAlert, UserRound, UserRoundPlus } from 'lucide-react';
import { MemberApiError } from '@/api/memberService';
import { Modal } from '@/components/ui/modal';
import type { AddMemberRequest } from '@/types/member.types';
import { EMPTY_FORM, guessFieldFromMessage, pickFormFieldErrors, toAddMemberRequest, validateMemberForm } from '../teamHelpers';
import type { MemberFormErrors, MemberFormField, MemberFormValues } from '../teamTypes';
import FormField from './FormField';

interface Props {
  // Must throw when adding fails. The parent closes this window when it succeeds.
  onSubmit: (data: AddMemberRequest) => Promise<void>;
  onClose: () => void;
}

// The form to add a team member. It is mounted only while open, so it always starts empty.
export default function AddMemberModal({ onSubmit, onClose }: Props) {
  const [values, setValues] = useState<MemberFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<MemberFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Do not close the window while the request is running
  const close = () => {
    if (!submitting) onClose();
  };

  const handleChange = (field: MemberFormField) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const found = validateMemberForm(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFormError(null);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await onSubmit(toAddMemberRequest(values));
    } catch (err) {
      const message = err instanceof Error && err.message ? err.message : 'Failed to add team member.';
      const fieldErrors = pickFormFieldErrors(err instanceof MemberApiError ? err.fieldErrors : undefined);

      // If the backend only sent a sentence like "Username already exists", highlight that field
      const guessed = guessFieldFromMessage(message);
      if (Object.keys(fieldErrors).length === 0 && guessed) fieldErrors[guessed] = message;

      setErrors(fieldErrors);
      // The message is shown under the field when there is one; otherwise in the red box
      setFormError(Object.keys(fieldErrors).length > 0 ? null : message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen onClose={close} className="m-4 max-w-[640px] overflow-hidden">
      {/* Header */}
      <div className="relative overflow-hidden bg-linear-to-br from-brand-950 via-brand-800 to-brand-900 px-6 py-6 pr-16 text-white sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/25 backdrop-blur-md">
            <UserRoundPlus className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-bold tracking-tight">Add team member</h2>
            <p className="mt-0.5 text-sm text-white/75">They sign in with their username and a temporary password.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="px-6 py-6 sm:px-8">
        <p className="mb-5 rounded-2xl bg-brand-25 px-4 py-3 text-xs leading-relaxed text-brand-800 ring-1 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-200 dark:ring-brand-500/20">
          Team members get a limited workspace: dashboard, events (view only), orders, tickets, check-in, demand
          forecast and announcements.
        </p>

        {formError && (
          <div role="alert" className="mb-5 flex items-start gap-3 rounded-2xl border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-300">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
          <FormField
            id="member-name" label="Full name" icon={UserRound} className="sm:col-span-2"
            value={values.name} onChange={handleChange('name')} error={errors.name}
            placeholder="For example, Ronaldo" maxLength={60} disabled={submitting} autoFocus
          />
          <FormField
            id="member-username" label="Username" icon={AtSign}
            value={values.username} onChange={handleChange('username')} error={errors.username}
            placeholder="cristiano.cr7" hint="Used to sign in. 3 to 30 characters." maxLength={30} disabled={submitting}
          />
          <FormField
            id="member-email" label="Email" icon={Mail} type="email" inputMode="email"
            value={values.email} onChange={handleChange('email')} error={errors.email}
            placeholder="cr7@example.com" hint="Login details are emailed here." maxLength={100} disabled={submitting}
          />
          <FormField
            id="member-phone" label="Phone number" icon={Phone} type="tel" inputMode="tel"
            value={values.phoneNo} onChange={handleChange('phoneNo')} error={errors.phoneNo}
            placeholder="03001234567" hint="11 digits." maxLength={13} disabled={submitting}
          />
          <FormField
            id="member-cnic" label="CNIC" icon={IdCard} inputMode="numeric"
            value={values.cnic} onChange={handleChange('cnic')} error={errors.cnic}
            placeholder="4210112345671" hint="13 digits. Dashes are fine." maxLength={15} disabled={submitting}
          />
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={close}
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserRoundPlus className="h-4 w-4" />}
            {submitting ? 'Adding…' : 'Add Member'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
