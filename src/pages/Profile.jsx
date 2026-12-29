import { useEffect, useRef, useState } from 'react';
import {
  FiAlertCircle,
  FiBriefcase,
  FiCamera,
  FiCheck,
  FiCheckCircle,
  FiEdit2,
  FiInfo,
  FiMail,
  FiPhone,
  FiSave,
  FiUser,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, PROBLEM_CATEGORIES, ROLE_LABELS, ROLES } from '../data/constants';
import { api } from '../utils/api';
import { uploadProblemPhoto } from '../utils/cloudinary';
import { formatDate } from '../utils/validators';

function makeDraft(profile) {
  return {
    name: profile.name || '',
    phone: profile.phone || '',
    department: profile.department || '',
    companyName: profile.companyName || '',
    industryFields: profile.industryFields || [],
    profilePhotoUrl: profile.profilePhotoUrl || '',
    profilePhotoPublicId: profile.profilePhotoPublicId || '',
    profilePhotoOriginalName: profile.profilePhotoOriginalName || '',
    profilePhotoMimeType: profile.profilePhotoMimeType || '',
    profilePhotoSizeBytes: profile.profilePhotoSizeBytes ?? null,
  };
}

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'U';
}

function Avatar({ name, url, className }) {
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    setUnavailable(false);
  }, [url]);

  return (
    <div className={`flex items-center justify-center overflow-hidden bg-blue-50 font-bold text-blue-700 ${className}`}>
      {url && !unavailable ? (
        <img
          src={url}
          alt={`${name}'s profile`}
          onError={() => setUnavailable(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initials(name)
      )}
    </div>
  );
}

function Field({ label, value, icon: Icon, hint }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-900 break-words">
        {Icon && <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />}
        {value || <span className="font-normal italic text-slate-400">Not provided</span>}
      </dd>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function TextInput({ id, label, value, onChange, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-300 bg-red-50/40' : 'border-slate-300 bg-white'
        }`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const photoInputRef = useRef(null);
  const [profile, setProfile] = useState(user);
  const [draft, setDraft] = useState(() => makeDraft(user || {}));
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const freshProfile = await api.me();
        if (!active) return;
        setProfile(freshProfile);
        setDraft(makeDraft(freshProfile));
        updateUser(freshProfile);
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not load your profile.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [updateUser]);

  const setValue = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: '' }));
    setFormError('');
    setSaved(false);
  };

  const beginEditing = () => {
    setDraft(makeDraft(profile));
    setFieldErrors({});
    setFormError('');
    setSaved(false);
    setEditing(true);
  };

  const cancelEditing = () => {
    setDraft(makeDraft(profile));
    setFieldErrors({});
    setFormError('');
    setEditing(false);
  };

  const toggleIndustryField = (field) => {
    const next = draft.industryFields.includes(field)
      ? draft.industryFields.filter((item) => item !== field)
      : [...draft.industryFields, field];
    setValue('industryFields', next);
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setFormError('');
    try {
      const upload = await uploadProblemPhoto(file);
      if (upload.mode !== 'cloudinary' || !upload.url?.startsWith('https://')) {
        throw new Error('Persistent photo uploads are not configured. Configure Cloudinary to save a profile photo.');
      }
      setValue('profilePhotoUrl', upload.url);
      setDraft((current) => ({
        ...current,
        profilePhotoPublicId: upload.publicId || '',
        profilePhotoOriginalName: upload.originalName || '',
        profilePhotoMimeType: upload.mimeType || '',
        profilePhotoSizeBytes: upload.sizeBytes ?? null,
      }));
    } catch (error) {
      setFormError(error.message || 'Profile photo upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = () => {
    setDraft((current) => ({
      ...current,
      profilePhotoUrl: '',
      profilePhotoPublicId: '',
      profilePhotoOriginalName: '',
      profilePhotoMimeType: '',
      profilePhotoSizeBytes: null,
    }));
    setFormError('');
    setSaved(false);
  };

  const validate = () => {
    const errors = {};
    const name = draft.name.trim();
    const phone = draft.phone.trim();
    if (!/^[A-Za-z.\s]{3,50}$/.test(name)) {
      errors.name = 'Use 3–50 letters, spaces, or dots.';
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      errors.phone = 'Enter 10 digits starting with 6, 7, 8, or 9.';
    }
    if (profile.role === ROLES.STUDENT && !DEPARTMENTS.includes(draft.department)) {
      errors.department = 'Select a department.';
    }
    if (profile.role === ROLES.INDUSTRY) {
      if (draft.companyName.trim().length < 3 || draft.companyName.trim().length > 120) {
        errors.companyName = 'Company name must be between 3 and 120 characters.';
      }
      if (draft.industryFields.length === 0) {
        errors.industryFields = 'Select at least one industry field.';
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaved(false);
    setFormError('');
    if (!validate()) return;

    const payload = {
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      profilePhotoUrl: draft.profilePhotoUrl || null,
      profilePhotoPublicId: draft.profilePhotoPublicId || null,
      profilePhotoOriginalName: draft.profilePhotoOriginalName || null,
      profilePhotoMimeType: draft.profilePhotoMimeType || null,
      profilePhotoSizeBytes: draft.profilePhotoSizeBytes,
    };
    if (profile.role === ROLES.STUDENT) payload.department = draft.department;
    if (profile.role === ROLES.INDUSTRY) {
      payload.companyName = draft.companyName.trim();
      payload.industryFields = draft.industryFields;
    }

    setSaving(true);
    try {
      const updatedProfile = await api.updateMyProfile(payload);
      setProfile(updatedProfile);
      setDraft(makeDraft(updatedProfile));
      updateUser(updatedProfile);
      setEditing(false);
      setSaved(true);
    } catch (error) {
      setFormError(error.message || 'Could not save your profile.');
      setFieldErrors(error.fieldErrors || {});
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center" role="status" aria-live="polite">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-[#2563EB]" />
        <p className="mt-3 text-sm text-slate-600">Loading your profile...</p>
      </main>
    );
  }

  if (loadError || !profile) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" role="alert">
          <div className="flex items-start gap-2">
            <FiAlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Your profile is unavailable</p>
              <p className="mt-1">{loadError || 'Profile information could not be loaded.'}</p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const role = profile.role;
  const roleName = ROLE_LABELS[role] || 'Account';
  const displayName = role === ROLES.INDUSTRY && profile.companyName ? profile.companyName : profile.name;
  const collegeStatusText = {
    verified: 'Verified',
    pending: 'Pending review',
    rejected: 'Review required',
    not_required: 'Not applicable',
  }[profile.collegeVerificationStatus] || 'Unavailable';

  return (
    <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-sm font-semibold text-[#2563EB]">Account settings</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          My profile
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Review and update the details connected to your CivicSolve account.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.5fr)]">
        <section className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs" aria-label="Profile summary">
          <div className="h-20 bg-gradient-to-r from-blue-600 via-blue-500 to-emerald-500" />
          <div className="px-5 pb-5">
            <div className="-mt-10 flex items-end justify-between gap-3">
              <Avatar
                name={profile.name}
                url={profile.profilePhotoUrl}
                className="h-20 w-20 rounded-2xl border-4 border-white text-2xl shadow-sm"
              />
              <span className="mb-1 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                {roleName}
              </span>
            </div>
            <h2 className="mt-3 break-words text-xl font-bold text-slate-900">{displayName}</h2>
            {role === ROLES.INDUSTRY && profile.name !== displayName && (
              <p className="mt-1 text-sm text-slate-600">{profile.name}</p>
            )}
            <p className="mt-1 text-sm text-slate-500">{profile.email}</p>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Member since</p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {profile.createdAt ? formatDate(profile.createdAt) : 'Date unavailable'}
              </p>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
              <FiInfo aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              Email and phone are shown here only to you. They are not included in public profile views.
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6" aria-labelledby="profile-details-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="profile-details-title" className="text-lg font-bold text-slate-900">
                Profile details
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {editing ? 'Update your details below, then save your changes.' : 'Your account information and role details.'}
              </p>
            </div>
            {!editing && (
              <button
                type="button"
                onClick={beginEditing}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <FiEdit2 aria-hidden="true" className="h-4 w-4" />
                Edit profile
              </button>
            )}
          </div>

          {saved && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800" role="status">
              <FiCheckCircle aria-hidden="true" className="h-5 w-5 shrink-0" />
              Your profile was saved.
            </div>
          )}
          {formError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">
              <FiAlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {editing ? (
            <form onSubmit={handleSave} noValidate className="mt-5 space-y-6">
              <fieldset disabled={saving}>
                <legend className="mb-3 text-sm font-bold text-slate-900">Personal information</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput
                    id="profile-name"
                    label={role === ROLES.INDUSTRY ? 'Contact name' : 'Full name'}
                    autoComplete="name"
                    maxLength={50}
                    value={draft.name}
                    onChange={(event) => setValue('name', event.target.value)}
                    error={fieldErrors.name}
                  />
                  <TextInput
                    id="profile-phone"
                    label="Phone number"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    value={draft.phone}
                    onChange={(event) => setValue('phone', event.target.value)}
                    error={fieldErrors.phone}
                  />
                </div>
                <div className="mt-4">
                  <label htmlFor="profile-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Email address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={profile.email}
                    readOnly
                    aria-describedby="profile-email-help"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600"
                  />
                  <p id="profile-email-help" className="mt-1.5 text-xs text-slate-500">
                    Email cannot be changed here because it is used to sign in.
                  </p>
                </div>
              </fieldset>

              {role === ROLES.STUDENT && (
                <fieldset disabled={saving} className="border-t border-slate-100 pt-5">
                  <legend className="mb-3 text-sm font-bold text-slate-900">Student details</legend>
                  <label htmlFor="profile-department" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    id="profile-department"
                    value={draft.department}
                    onChange={(event) => setValue('department', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.department)}
                    aria-describedby={fieldErrors.department ? 'profile-department-error' : undefined}
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 sm:max-w-sm ${
                      fieldErrors.department ? 'border-red-300' : 'border-slate-300'
                    }`}
                  >
                    <option value="">Select department</option>
                    {DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
                  </select>
                  {fieldErrors.department && <p id="profile-department-error" className="mt-1.5 text-xs font-medium text-red-700">{fieldErrors.department}</p>}
                  <p className="mt-2 text-xs text-slate-500">
                    {profile.collegeVerificationStatus === 'verified'
                      ? `Verified college: ${profile.collegeName || 'Unavailable'}`
                      : `College verification: ${collegeStatusText}. Review details are not shown here.`}
                  </p>
                </fieldset>
              )}

              {role === ROLES.INDUSTRY && (
                <fieldset disabled={saving} className="border-t border-slate-100 pt-5">
                  <legend className="mb-3 text-sm font-bold text-slate-900">Industry details</legend>
                  <TextInput
                    id="profile-company"
                    label="Company or organization"
                    autoComplete="organization"
                    maxLength={120}
                    value={draft.companyName}
                    onChange={(event) => setValue('companyName', event.target.value)}
                    error={fieldErrors.companyName}
                  />
                  <fieldset className="mt-4">
                    <legend className="mb-2 text-sm font-semibold text-slate-700">Industry fields</legend>
                    <p className="mb-3 text-xs text-slate-500">Choose the civic problem areas your organization can support.</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {PROBLEM_CATEGORIES.map((field) => (
                        <label key={field} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                          <input
                            type="checkbox"
                            checked={draft.industryFields.includes(field)}
                            onChange={() => toggleIndustryField(field)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          {field}
                        </label>
                      ))}
                    </div>
                    {fieldErrors.industryFields && <p className="mt-2 text-xs font-medium text-red-700" role="alert">{fieldErrors.industryFields}</p>}
                  </fieldset>
                </fieldset>
              )}

              <fieldset disabled={saving} className="border-t border-slate-100 pt-5">
                <legend className="mb-3 text-sm font-bold text-slate-900">Profile photo</legend>
                <p className="mb-3 text-xs text-slate-500">JPG, PNG, or WEBP, up to 5 MB. A persistent upload service is required to save a photo.</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar
                    name={draft.name}
                    url={draft.profilePhotoUrl}
                    className="h-14 w-14 rounded-xl text-lg"
                  />
                  <input
                    ref={photoInputRef}
                    id="profile-photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onChange={handlePhotoChange}
                    className="sr-only"
                    aria-label="Choose profile photo"
                  />
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={uploading || saving}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <FiCamera aria-hidden="true" className="h-4 w-4" />
                    {uploading ? 'Uploading...' : draft.profilePhotoUrl ? 'Replace photo' : 'Choose photo'}
                  </button>
                  {draft.profilePhotoUrl && (
                    <button
                      type="button"
                      onClick={removePhoto}
                      disabled={saving || uploading}
                      className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                    >
                      <FiX aria-hidden="true" className="h-4 w-4" />
                      Remove
                    </button>
                  )}
                  {uploading && <span className="text-sm text-slate-500" role="status">Uploading photo...</span>}
                </div>
              </fieldset>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving || uploading}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <FiX aria-hidden="true" className="h-4 w-4" />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" aria-hidden="true" /> : <FiSave aria-hidden="true" className="h-4 w-4" />}
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-5 space-y-6">
              <section aria-labelledby="personal-info-heading">
                <h3 id="personal-info-heading" className="mb-3 text-sm font-bold text-slate-900">Personal information</h3>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <Field label={role === ROLES.INDUSTRY ? 'Contact name' : 'Full name'} value={profile.name} icon={FiUser} />
                  <Field label="Email address" value={profile.email} icon={FiMail} hint="Private to your account" />
                  <Field label="Phone number" value={profile.phone} icon={FiPhone} hint="Private to your account" />
                </dl>
              </section>

              {role === ROLES.STUDENT && (
                <section className="border-t border-slate-100 pt-5" aria-labelledby="student-info-heading">
                  <h3 id="student-info-heading" className="mb-3 text-sm font-bold text-slate-900">Student details</h3>
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <Field label="Department" value={profile.department} />
                    <Field
                      label="College verification"
                      value={collegeStatusText}
                      hint={profile.collegeVerificationStatus === 'verified' ? profile.collegeName : 'Review information is kept private.'}
                    />
                  </dl>
                </section>
              )}

              {role === ROLES.INDUSTRY && (
                <section className="border-t border-slate-100 pt-5" aria-labelledby="industry-info-heading">
                  <h3 id="industry-info-heading" className="mb-3 text-sm font-bold text-slate-900">Industry details</h3>
                  <dl className="space-y-4">
                    <Field label="Company or organization" value={profile.companyName} icon={FiBriefcase} />
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Industry fields</dt>
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {(profile.industryFields || []).length ? profile.industryFields.map((field) => (
                          <span key={field} className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-800">{field}</span>
                        )) : <span className="text-sm italic text-slate-400">No fields selected</span>}
                      </dd>
                    </div>
                  </dl>
                </section>
              )}

              <section className="border-t border-slate-100 pt-5" aria-labelledby="account-info-heading">
                <h3 id="account-info-heading" className="mb-3 text-sm font-bold text-slate-900">Account</h3>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <Field label="Account type" value={roleName} />
                  <Field label="Account ID" value={profile.id} />
                </dl>
              </section>

              <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-xs leading-5 text-slate-600">
                <FiCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                Changes you make here update your signed-in account. Your login email and account type are fixed.
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
