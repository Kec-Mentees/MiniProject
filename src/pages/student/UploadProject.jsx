import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, useBlocker, useNavigate, useSearchParams } from 'react-router-dom';
import { FiCheckCircle, FiFileText, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { WORK_STATUS } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  generateId,
  getProblems,
  getProjects,
  getWorks,
  saveProjects,
  saveWorks,
} from '../../utils/storage';
import {
  countWords,
  isValidHttpsUrl,
  trimText,
  validateProjectFile,
} from '../../utils/validators';
import { isCloudinaryConfigured, uploadProjectFile } from '../../utils/cloudinary';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../components/Toast';

export default function UploadProject() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedProblemId = searchParams.get('problemId') || '';

  const [inProgressProblems, setInProgressProblems] = useState([]);
  const [existingProjects, setExistingProjects] = useState([]);
  const [fileUploading, setFileUploading] = useState(false);
  const [fileError, setFileError] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');
  const fileInputRef = useRef(null);
  const allowLeaveRef = useRef(false);

  const loadAvailable = () => {
    if (!user) return;
    const works = getWorks().filter(
      (w) => w.studentId === user.id && w.status === WORK_STATUS.IN_PROGRESS
    );
    const projects = getProjects().filter((p) => p.studentId === user.id);
    setExistingProjects(projects);

    const problems = getProblems();
    const uploadedProblemIds = new Set(projects.map((p) => p.problemId));

    const eligible = works
      .filter((w) => !uploadedProblemIds.has(w.problemId))
      .map((w) => problems.find((p) => p.id === w.problemId))
      .filter(Boolean);

    setInProgressProblems(eligible);
  };

  useEffect(() => {
    loadAvailable();
    const sync = () => loadAvailable();
    window.addEventListener('storage', sync);
    window.addEventListener(DATA_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(DATA_UPDATED_EVENT, sync);
    };
  }, [user?.id]);

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, touchedFields, isValid, isSubmitting, isDirty },
  } = useForm({
    mode: 'all',
    defaultValues: {
      problemId: preselectedProblemId,
      title: '',
      description: '',
      fileUrl: '',
      link: '',
    },
  });

  useEffect(() => {
    if (
      preselectedProblemId &&
      inProgressProblems.some((p) => p.id === preselectedProblemId)
    ) {
      setValue('problemId', preselectedProblemId, { shouldValidate: true });
    }
  }, [preselectedProblemId, inProgressProblems, setValue]);

  const watchedFile = watch('fileUrl');
  const watchedLink = watch('link');
  const watchedDesc = watch('description') || '';
  const wordCount = countWords(watchedDesc);

  const hasUnsavedWork = isDirty && !submittedMsg && !allowLeaveRef.current;

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (hasUnsavedWork) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasUnsavedWork]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedWork && currentLocation.pathname !== nextLocation.pathname
  );

  const handleFilePicked = async (e, fieldOnChange, fieldOnBlur) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationErr = validateProjectFile(file);
    if (validationErr) {
      setFileError(validationErr);
      fieldOnBlur();
      return;
    }

    setFileError('');
    setFileUploading(true);
    try {
      const res = await uploadProjectFile(file);
      fieldOnChange(res.fileUrl);
      fieldOnBlur();
    } catch (err) {
      setFileError(err.message || 'File upload failed');
    } finally {
      setFileUploading(false);
    }
  };

  const atLeastOneAsset = useMemo(() => {
    return Boolean(trimText(watchedFile) || trimText(watchedLink));
  }, [watchedFile, watchedLink]);

  const onSubmit = (data) => {
    if (!trimText(data.fileUrl) && !trimText(data.link)) {
      return;
    }
    try {
      const latestProjects = getProjects();
      if (
        latestProjects.some(
          (p) => p.problemId === data.problemId && p.studentId === user.id
        )
      ) {
        showToast('You have already uploaded a project for this problem', 'error');
        return;
      }

      const now = new Date().toISOString();
      const newProject = {
        id: generateId('proj'),
        problemId: data.problemId,
        studentId: user.id,
        title: trimText(data.title),
        description: trimText(data.description),
        fileUrl: trimText(data.fileUrl) || undefined,
        link: trimText(data.link) || undefined,
        createdAt: now,
      };

      saveProjects([newProject, ...latestProjects]);

      // Status changes to Completed only after the upload succeeds
      const latestWorks = getWorks().map((w) => {
        if (w.problemId === data.problemId && w.studentId === user.id) {
          return {
            ...w,
            status: WORK_STATUS.COMPLETED,
            completedAt: now,
          };
        }
        return w;
      });
      saveWorks(latestWorks);

      allowLeaveRef.current = true;
      reset();
      setSubmittedMsg('Project uploaded! Your work status is now marked as Completed.');
      showToast('Project uploaded and problem marked Completed!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload project', 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Upload Solution Project</h1>
        <p className="mt-1 text-sm text-slate-600">
          Submit your completed solution for a problem you are working on. Project details are
          visible to Admin only.
        </p>
      </div>

      {submittedMsg && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-green-50 border border-green-200 text-green-900 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <FiCheckCircle className="w-5 h-5 text-[#16A34A] shrink-0" />
            <span>{submittedMsg}</span>
          </div>
          <Link
            to="/student/my-work"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#16A34A] text-white hover:bg-green-700"
          >
            View My Work
          </Link>
        </div>
      )}

      {inProgressProblems.length === 0 ? (
        <EmptyState
          title="No In Progress problems ready for upload"
          description={
            existingProjects.length > 0
              ? 'You have already uploaded projects for your active work. Pick another approved problem to start working!'
              : 'Click "Interested" on an approved problem first before uploading a solution project.'
          }
          action={
            <Link
              to="/student/browse"
              className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
            >
              Browse Approved Problems
            </Link>
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
            {/* Problem Select */}
            <div>
              <label htmlFor="proj-problem" className="block text-sm font-semibold text-slate-700 mb-1">
                Problem Worked On <span className="text-red-500">*</span>
              </label>
              <select
                id="proj-problem"
                {...register('problemId', {
                  required: 'Please select a problem you are working on',
                })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="">Select an In Progress problem</option>
                {inProgressProblems.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.category})
                  </option>
                ))}
              </select>
              {touchedFields.problemId && errors.problemId && (
                <p className="mt-1 text-xs text-red-600">{errors.problemId.message}</p>
              )}
            </div>

            {/* Project Title */}
            <div>
              <label htmlFor="proj-title" className="block text-sm font-semibold text-slate-700 mb-1">
                Project Title <span className="text-red-500">*</span>
              </label>
              <input
                id="proj-title"
                type="text"
                placeholder="e.g. Modular Stormwater Silt Trap Blueprint"
                {...register('title', {
                  validate: (val) => {
                    const trimmed = trimText(val);
                    if (!trimmed) return 'Project title is required';
                    if (trimmed.length < 5 || trimmed.length > 100) {
                      return 'Title must be between 5 and 100 characters';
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

            {/* Project Description */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="proj-desc" className="block text-sm font-semibold text-slate-700">
                  Project Description <span className="text-red-500">*</span>
                </label>
                <span
                  className={`text-xs font-medium ${
                    wordCount >= 50 && wordCount <= 1000 ? 'text-[#16A34A]' : 'text-slate-500'
                  }`}
                >
                  {wordCount}/50 words min (max 1000)
                </span>
              </div>
              <textarea
                id="proj-desc"
                rows={5}
                placeholder="Explain your engineering approach, materials/tech stack, testing, and expected civic impact (minimum 50 words)..."
                {...register('description', {
                  validate: (val) => {
                    const trimmed = trimText(val);
                    if (!trimmed) return 'Description is required';
                    const wc = countWords(trimmed);
                    if (wc < 50) return `Description must be at least 50 words (currently ${wc})`;
                    if (wc > 1000) return `Description cannot exceed 1000 words (currently ${wc})`;
                    return true;
                  },
                })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              {touchedFields.description && errors.description && (
                <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* File or Link section */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Project Deliverables <span className="text-red-500">*</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Provide at least one: upload a project file OR enter an HTTPS project link.
                </p>
              </div>

              {/* Project File */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Project File (PDF, ZIP, PPTX, DOCX • Max 10 MB)
                </span>
                <Controller
                  name="fileUrl"
                  control={control}
                  render={({ field }) => (
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.zip,.pptx,.docx"
                        onChange={(e) => handleFilePicked(e, field.onChange, field.onBlur)}
                        className="hidden"
                      />
                      {fileUploading ? (
                        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50 flex items-center gap-3 text-xs font-medium text-slate-700">
                          <span className="w-5 h-5 border-2 border-blue-200 border-t-[#2563EB] rounded-full animate-spin" />
                          <span>Uploading file...</span>
                        </div>
                      ) : field.value ? (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 truncate">
                            <FiFileText className="w-4 h-4 text-[#2563EB] shrink-0" />
                            <span className="truncate">{field.value}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              field.onChange('');
                              field.onBlur();
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-4 px-4 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-[#2563EB] text-xs font-semibold text-slate-700 flex flex-col items-center gap-1.5"
                        >
                          <FiUploadCloud className="w-6 h-6 text-slate-400" />
                          <span>Choose PDF, ZIP, PPTX, or DOCX file</span>
                          {!isCloudinaryConfigured() && (
                            <span className="text-[11px] font-normal text-slate-400">
                              Demo mode: stores filename locally
                            </span>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                />
                {fileError && <p className="mt-1 text-xs text-red-600">{fileError}</p>}
              </div>

              {/* Project HTTPS Link */}
              <div>
                <label htmlFor="proj-link" className="block text-xs font-semibold text-slate-700 mb-1">
                  External Project Link (HTTPS URL)
                </label>
                <input
                  id="proj-link"
                  type="url"
                  placeholder="https://github.com/username/project-repo"
                  {...register('link', {
                    validate: (val) => {
                      const trimmed = trimText(val);
                      if (!trimmed) return true; // optional if file provided
                      return isValidHttpsUrl(trimmed) || 'Link must be a valid https:// URL';
                    },
                  })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                {touchedFields.link && errors.link && (
                  <p className="mt-1 text-xs text-red-600">{errors.link.message}</p>
                )}
              </div>

              {!atLeastOneAsset && (touchedFields.link || touchedFields.fileUrl) && (
                <p className="text-xs text-red-600">
                  Please upload a project file or enter a valid HTTPS link.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/student/my-work')}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isValid || !atLeastOneAsset || isSubmitting || fileUploading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#16A34A] hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiUploadCloud className="w-4 h-4" />
                {isSubmitting ? 'Uploading...' : 'Submit Project & Mark Completed'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        isOpen={blocker.state === 'blocked'}
        title="Leave unsaved project form?"
        message="You have unsaved project details. Leaving this page will discard your progress."
        confirmLabel="Leave Page"
        cancelLabel="Stay Here"
        variant="danger"
        onConfirm={() => blocker.proceed()}
        onCancel={() => blocker.reset()}
      />
    </div>
  );
}
