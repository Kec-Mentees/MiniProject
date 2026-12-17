import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, useBlocker, useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiSend } from 'react-icons/fi';
import { PROBLEM_CATEGORIES, PROBLEM_STATUS } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import { generateId, getProblems, saveProblems } from '../../utils/storage';
import {
  countUniqueWords,
  countWords,
  isInsideIndia,
  trimText,
} from '../../utils/validators';
import ImageUpload from '../../components/ImageUpload';
import MapPicker from '../../components/MapPicker';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

export default function SubmitProblem() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [photoUploading, setPhotoUploading] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [submitError, setSubmitError] = useState('');
  const allowLeaveRef = useRef(false);

  const {
    register,
    control,
    watch,
    reset,
    handleSubmit,
    formState: { errors, touchedFields, isValid, isSubmitting, isDirty },
  } = useForm({
    mode: 'all',
    defaultValues: {
      title: '',
      category: '',
      description: '',
      photoUrl: '',
      location: null,
      areaName: '',
      peopleAffected: '',
    },
  });

  const descriptionVal = watch('description') || '';
  const wordCount = countWords(descriptionVal);
  const uniqueWordCount = countUniqueWords(descriptionVal);

  const hasUnsavedWork = isDirty && !submittedMsg && !allowLeaveRef.current;

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedWork) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedWork]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedWork && currentLocation.pathname !== nextLocation.pathname
  );

  const onSubmit = (data) => {
    setSubmitError('');
    try {
      const newProblem = {
        id: generateId('prob'),
        title: trimText(data.title),
        category: data.category,
        description: trimText(data.description),
        photoUrl: data.photoUrl,
        location: data.location,
        areaName: trimText(data.areaName),
        peopleAffected: Number(data.peopleAffected),
        status: PROBLEM_STATUS.PENDING,
        citizenId: user.id,
        createdAt: new Date().toISOString(),
      };
      const existing = getProblems();
      saveProblems([newProblem, ...existing]);
      allowLeaveRef.current = true;
      reset();
      setSubmittedMsg('Your problem has been submitted for verification');
      showToast('Your problem has been submitted for verification', 'success');
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit problem');
      showToast(err.message || 'Failed to submit problem', 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Submit a Civic Problem</h1>
        <p className="mt-1 text-sm text-slate-600">
          Report an area-level problem. Submissions are reviewed by an admin before becoming public.
        </p>
      </div>

      {submittedMsg && (
        <div
          role="status"
          className="mb-6 p-4 rounded-2xl bg-green-50 border border-green-200 text-green-900 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <FiCheckCircle className="w-5 h-5 text-[#16A34A] shrink-0" />
            <span>{submittedMsg}</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/citizen/my-problems"
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#16A34A] text-white hover:bg-green-700"
            >
              View My Problems
            </Link>
            <button
              type="button"
              onClick={() => {
                allowLeaveRef.current = false;
                setSubmittedMsg('');
              }}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-green-300 bg-white text-green-800 hover:bg-green-100"
            >
              Submit Another
            </button>
          </div>
        </div>
      )}

      {submitError && (
        <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="prob-title" className="block text-sm font-semibold text-slate-700 mb-1">
              Problem Title <span className="text-red-500">*</span>
            </label>
            <input
              id="prob-title"
              type="text"
              placeholder="e.g. Waste Segregation & Compost Solution Needed in Ward 5"
              {...register('title', {
                validate: (val) => {
                  const trimmed = trimText(val);
                  if (!trimmed) return 'Title is required';
                  if (trimmed.length < 10 || trimmed.length > 100) {
                    return 'Title must be between 10 and 100 characters';
                  }
                  return true;
                },
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {touchedFields.title && errors.title && (
              <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label htmlFor="prob-category" className="block text-sm font-semibold text-slate-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              id="prob-category"
              {...register('category', { required: 'Category is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="">Select a problem category</option>
              {PROBLEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {touchedFields.category && errors.category && (
              <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="prob-desc" className="block text-sm font-semibold text-slate-700">
                Description <span className="text-red-500">*</span>
              </label>
              <span
                className={`text-xs font-medium ${
                  wordCount >= 50 && wordCount <= 500 && uniqueWordCount >= 20
                    ? 'text-[#16A34A]'
                    : 'text-slate-500'
                }`}
              >
                {wordCount}/50 words min (max 500) • {uniqueWordCount}/20 unique words
              </span>
            </div>
            <textarea
              id="prob-desc"
              rows={5}
              placeholder="Describe the area-level problem, why a design, sensor, app, or system solution is needed, and how it affects the community..."
              {...register('description', {
                validate: (val) => {
                  const trimmed = trimText(val);
                  if (!trimmed) return 'Description is required';
                  const wc = countWords(trimmed);
                  if (wc < 50) return `Description must be at least 50 words (currently ${wc})`;
                  if (wc > 500) return `Description cannot exceed 500 words (currently ${wc})`;
                  const uc = countUniqueWords(trimmed);
                  if (uc < 20) {
                    return `Use at least 20 different words to explain clearly (currently ${uc})`;
                  }
                  return true;
                },
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {touchedFields.description && errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Photo */}
          <div>
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">
              Problem Photo <span className="text-red-500">*</span>
            </span>
            <Controller
              name="photoUrl"
              control={control}
              rules={{
                validate: (val) => Boolean(val) || 'A photo of the problem is required',
              }}
              render={({ field }) => (
                <ImageUpload
                  value={field.value}
                  onChange={(url) => field.onChange(url)}
                  onBlur={field.onBlur}
                  onUploadingChange={setPhotoUploading}
                />
              )}
            />
            {touchedFields.photoUrl && errors.photoUrl && (
              <p className="mt-1 text-xs text-red-600">{errors.photoUrl.message}</p>
            )}
          </div>

          {/* Location Map */}
          <div>
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">
              Pin Location on Map (India) <span className="text-red-500">*</span>
            </span>
            <Controller
              name="location"
              control={control}
              rules={{
                validate: (val) => {
                  if (!val || typeof val.lat !== 'number' || typeof val.lng !== 'number') {
                    return 'Please pin the problem location on the map';
                  }
                  if (!isInsideIndia(val)) {
                    return 'Location must be inside India';
                  }
                  return true;
                },
              }}
              render={({ field }) => (
                <MapPicker
                  value={field.value}
                  onChange={(coords) => field.onChange(coords)}
                  onBlur={field.onBlur}
                />
              )}
            />
            {touchedFields.location && errors.location && (
              <p className="mt-1 text-xs text-red-600">{errors.location.message}</p>
            )}
          </div>

          {/* Affected area name & People affected */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prob-area" className="block text-sm font-semibold text-slate-700 mb-1">
                Affected Area Name <span className="text-red-500">*</span>
              </label>
              <input
                id="prob-area"
                type="text"
                placeholder="e.g. Ward 5, Kothrud, Pune"
                {...register('areaName', {
                  validate: (val) => {
                    const trimmed = trimText(val);
                    if (!trimmed) return 'Affected area name is required';
                    if (trimmed.length < 3) return 'Area name must be at least 3 characters';
                    return true;
                  },
                })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              {touchedFields.areaName && errors.areaName && (
                <p className="mt-1 text-xs text-red-600">{errors.areaName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="prob-people" className="block text-sm font-semibold text-slate-700 mb-1">
                Approx. People Affected <span className="text-red-500">*</span>
              </label>
              <input
                id="prob-people"
                type="number"
                min={10}
                step={1}
                placeholder="e.g. 200 (minimum 10)"
                {...register('peopleAffected', {
                  validate: (val) => {
                    const str = String(val ?? '').trim();
                    if (!str) return 'Number of people affected is required';
                    const num = Number(str);
                    if (!Number.isInteger(num) || num < 10) {
                      return 'Must be a whole number of at least 10';
                    }
                    return true;
                  },
                })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              {touchedFields.peopleAffected && errors.peopleAffected && (
                <p className="mt-1 text-xs text-red-600">{errors.peopleAffected.message}</p>
              )}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/citizen/my-problems')}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || isSubmitting || photoUploading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FiSend className="w-4 h-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Problem'}
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={blocker.state === 'blocked'}
        title="Leave unsaved problem form?"
        message="You have unsaved changes in your problem submission form. Leaving now will discard them."
        confirmLabel="Leave Page"
        cancelLabel="Stay Here"
        variant="danger"
        onConfirm={() => blocker.proceed()}
        onCancel={() => blocker.reset()}
      />
    </div>
  );
}
