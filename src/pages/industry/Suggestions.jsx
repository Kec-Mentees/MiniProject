import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { FiBriefcase, FiCheckCircle, FiSend } from 'react-icons/fi';
import { PROBLEM_STATUS } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  generateId,
  getProblems,
  getSuggestions,
  saveSuggestions,
} from '../../utils/storage';
import { countWords, trimText } from '../../utils/validators';
import { useToast } from '../../components/Toast';

export default function Suggestions() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const preselectedProblemId = searchParams.get('problemId') || '';

  const [approvedProblems, setApprovedProblems] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [dupError, setDupError] = useState('');

  const loadProblems = () => {
    const myFields = user?.industryFields || [];
    const list = getProblems()
      .filter((p) => p.status === PROBLEM_STATUS.APPROVED)
      .sort((a, b) => {
        const am = myFields.includes(a.category) ? 1 : 0;
        const bm = myFields.includes(b.category) ? 1 : 0;
        return bm - am;
      });
    setApprovedProblems(list);
  };

  useEffect(() => {
    loadProblems();
    const sync = () => loadProblems();
    window.addEventListener('storage', sync);
    window.addEventListener(DATA_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(DATA_UPDATED_EVENT, sync);
    };
  }, [user?.industryFields]);

  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, touchedFields, isValid, isSubmitting },
  } = useForm({
    mode: 'all',
    defaultValues: {
      problemId: preselectedProblemId,
      text: '',
    },
  });

  useEffect(() => {
    if (
      preselectedProblemId &&
      approvedProblems.some((p) => p.id === preselectedProblemId)
    ) {
      setValue('problemId', preselectedProblemId, { shouldValidate: true });
    }
  }, [preselectedProblemId, approvedProblems, setValue]);

  const textVal = watch('text') || '';
  const selectedProblemId = watch('problemId');
  const wordCount = countWords(textVal);

  const onSubmit = (data) => {
    setDupError('');
    setSuccessMsg('');
    const cleanText = trimText(data.text);
    const normalized = cleanText.toLowerCase();

    const existing = getSuggestions();
    const isDuplicate = existing.some(
      (s) =>
        s.problemId === data.problemId &&
        trimText(s.text).toLowerCase() === normalized
    );

    if (isDuplicate) {
      setDupError('This exact suggestion text has already been posted on this problem.');
      return;
    }

    try {
      const newSuggestion = {
        id: generateId('sug'),
        problemId: data.problemId,
        industryId: user.id,
        text: cleanText,
        createdAt: new Date().toISOString(),
      };
      saveSuggestions([newSuggestion, ...existing]);
      reset({ problemId: data.problemId, text: '' });
      setSuccessMsg('Your technical suggestion has been published!');
      showToast('Suggestion added successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save suggestion', 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Company & Fields Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <FiBriefcase className="w-5 h-5 text-[#2563EB]" />
          <span>{user?.companyName || user?.name}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(user?.industryFields || []).map((field) => (
            <span
              key={field}
              className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200"
            >
              {field}
            </span>
          ))}
        </div>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Add Industry Suggestion</h1>
        <p className="mt-1 text-sm text-slate-600">
          Share actionable engineering advice or implementation guidance on approved civic problems.
        </p>
      </div>

      {successMsg && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-green-50 border border-green-200 text-green-900 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <FiCheckCircle className="w-5 h-5 text-[#16A34A]" />
            <span>{successMsg}</span>
          </div>
          <Link
            to="/industry/my-suggestions"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#16A34A] text-white hover:bg-green-700"
          >
            View My Suggestions
          </Link>
        </div>
      )}

      {dupError && (
        <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {dupError}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          <div>
            <label htmlFor="sug-problem" className="block text-sm font-semibold text-slate-700 mb-1">
              Select Approved Problem <span className="text-red-500">*</span>
            </label>
            <select
              id="sug-problem"
              {...register('problemId', { required: 'Please select an approved problem' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="">Choose an approved problem</option>
              {approvedProblems.map((p) => {
                const inField = (user?.industryFields || []).includes(p.category);
                return (
                  <option key={p.id} value={p.id}>
                    {inField ? '[Your field] ' : ''}
                    {p.title} ({p.category})
                  </option>
                );
              })}
            </select>
            {touchedFields.problemId && errors.problemId && (
              <p className="mt-1 text-xs text-red-600">{errors.problemId.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="sug-text" className="block text-sm font-semibold text-slate-700">
                Technical Suggestion <span className="text-red-500">*</span>
              </label>
              <span
                className={`text-xs font-medium ${
                  wordCount >= 30 && wordCount <= 300 ? 'text-[#16A34A]' : 'text-slate-500'
                }`}
              >
                {wordCount}/30 words min (max 300)
              </span>
            </div>
            <textarea
              id="sug-text"
              rows={5}
              placeholder="Write practical technical guidance, material specs, safety precautions, or design tips (minimum 30 words)..."
              {...register('text', {
                validate: (val) => {
                  const trimmed = trimText(val);
                  if (!trimmed) return 'Suggestion text is required';
                  const wc = countWords(trimmed);
                  if (wc < 30) return `Suggestion must be at least 30 words (currently ${wc})`;
                  if (wc > 300) return `Suggestion cannot exceed 300 words (currently ${wc})`;
                  if (selectedProblemId) {
                    const dup = getSuggestions().some(
                      (s) =>
                        s.problemId === selectedProblemId &&
                        trimText(s.text).toLowerCase() === trimmed.toLowerCase()
                    );
                    if (dup) {
                      return 'This exact suggestion text has already been posted on this problem';
                    }
                  }
                  return true;
                },
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {touchedFields.text && errors.text && (
              <p className="mt-1 text-xs text-red-600">{errors.text.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!isValid || isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FiSend className="w-4 h-4" />
              {isSubmitting ? 'Publishing...' : 'Publish Suggestion'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
