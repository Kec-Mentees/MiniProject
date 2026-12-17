import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiMapPin,
  FiMessageCircle,
  FiMessageSquare,
  FiRotateCcw,
  FiStar,
  FiTag,
  FiUser,
  FiUsers,
  FiX,
  FiCheck,
} from 'react-icons/fi';
import {
  COLLAB_CHOICE,
  PROBLEM_STATUS,
  ROLES,
  WORK_STATUS,
} from '../data/constants';
import { useAuth } from '../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  generateId,
  getChats,
  getCollaborations,
  getDisplayIndustryName,
  getIndustryRatingSummary,
  getIndustryReviews,
  getProblemById,
  getProblemCounts,
  getPublicAuthorName,
  getSuggestions,
  getUsers,
  getWorks,
  saveChats,
  saveCollaborations,
  saveWorks,
} from '../utils/storage';
import { formatDate } from '../utils/validators';
import StatusBadge from '../components/StatusBadge';
import MapPicker from '../components/MapPicker';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

export default function ProblemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [problem, setProblem] = useState(null);
  const [works, setWorks] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [users, setUsers] = useState([]);
  const [collaborations, setCollaborations] = useState([]);
  const [chats, setChats] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [confirmInterestOpen, setConfirmInterestOpen] = useState(false);

  const loadData = () => {
    setProblem(getProblemById(id));
    setWorks(getWorks());
    setSuggestions(getSuggestions().filter((s) => s.problemId === id));
    setUsers(getUsers());
    setCollaborations(getCollaborations());
    setChats(getChats());
    setReviews(getIndustryReviews());
  };

  useEffect(() => {
    loadData();
    const sync = () => loadData();
    window.addEventListener('storage', sync);
    window.addEventListener(DATA_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(DATA_UPDATED_EVENT, sync);
    };
  }, [id]);

  const counts = useMemo(
    () => (problem ? getProblemCounts(problem.id, works) : { working: 0, completed: 0 }),
    [problem, works]
  );

  const myWork = useMemo(() => {
    if (!user || user.role !== ROLES.STUDENT || !problem) return null;
    return works.find((w) => w.problemId === problem.id && w.studentId === user.id) || null;
  }, [user, problem, works]);

  const relevantIndustries = useMemo(() => {
    if (!problem) return [];
    return users.filter(
      (u) =>
        u.role === ROLES.INDUSTRY &&
        !u.removed &&
        Array.isArray(u.industryFields) &&
        u.industryFields.includes(problem.category)
    );
  }, [users, problem]);

  if (!problem) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Problem not found"
          description="This civic problem does not exist or may have been removed."
          action={
            <Link
              to="/problems"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#2563EB] text-white"
            >
              Browse Problems
            </Link>
          }
        />
      </div>
    );
  }

  const canViewNonApproved =
    user && (user.role === ROLES.ADMIN || user.id === problem.citizenId);

  if (problem.status !== PROBLEM_STATUS.APPROVED && !canViewNonApproved) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="This problem is not public"
          description="Only admin-approved problems are visible to the public."
          action={
            <Link
              to="/problems"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#2563EB] text-white"
            >
              View Approved Problems
            </Link>
          }
        />
      </div>
    );
  }

  const handleConfirmInterested = () => {
    if (!user || user.role !== ROLES.STUDENT) return;
    const latestWorks = getWorks();
    const alreadyExists = latestWorks.some(
      (w) => w.problemId === problem.id && w.studentId === user.id
    );
    if (alreadyExists) {
      setConfirmInterestOpen(false);
      return;
    }
    const newWork = {
      id: generateId('wrk'),
      problemId: problem.id,
      studentId: user.id,
      status: WORK_STATUS.IN_PROGRESS,
      startedAt: new Date().toISOString(),
    };
    try {
      saveWorks([...latestWorks, newWork]);
      setConfirmInterestOpen(false);
      showToast('You are now working on this problem!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not save work status', 'error');
    }
  };

  const handleAcceptIndustry = (industry) => {
    if (!user || user.role !== ROLES.STUDENT || !myWork) return;
    try {
      const latestCollabs = getCollaborations();
      const existingIdx = latestCollabs.findIndex(
        (c) =>
          c.problemId === problem.id &&
          c.studentId === user.id &&
          c.industryId === industry.id
      );

      const updatedAt = new Date().toISOString();
      if (existingIdx >= 0) {
        latestCollabs[existingIdx] = {
          ...latestCollabs[existingIdx],
          choice: COLLAB_CHOICE.ACCEPTED,
          updatedAt,
        };
        saveCollaborations([...latestCollabs]);
      } else {
        saveCollaborations([
          ...latestCollabs,
          {
            id: generateId('col'),
            problemId: problem.id,
            studentId: user.id,
            industryId: industry.id,
            choice: COLLAB_CHOICE.ACCEPTED,
            updatedAt,
          },
        ]);
      }

      const latestChats = getChats();
      let chat = latestChats.find(
        (c) =>
          c.problemId === problem.id &&
          c.studentId === user.id &&
          c.industryId === industry.id
      );

      if (!chat) {
        chat = {
          id: generateId('chat'),
          problemId: problem.id,
          studentId: user.id,
          industryId: industry.id,
          messages: [],
        };
        saveChats([...latestChats, chat]);
      }

      showToast(`Collaboration started with ${industry.companyName || industry.name}`, 'success');
      navigate(`/student/chats?chatId=${chat.id}`);
    } catch (err) {
      showToast(err.message || 'Could not start collaboration', 'error');
    }
  };

  const handleRejectIndustry = (industry) => {
    if (!user || user.role !== ROLES.STUDENT || !myWork) return;
    try {
      const latestCollabs = getCollaborations();
      const existingIdx = latestCollabs.findIndex(
        (c) =>
          c.problemId === problem.id &&
          c.studentId === user.id &&
          c.industryId === industry.id
      );
      const updatedAt = new Date().toISOString();
      if (existingIdx >= 0) {
        latestCollabs[existingIdx] = {
          ...latestCollabs[existingIdx],
          choice: COLLAB_CHOICE.REJECTED,
          updatedAt,
        };
        saveCollaborations([...latestCollabs]);
      } else {
        saveCollaborations([
          ...latestCollabs,
          {
            id: generateId('col'),
            problemId: problem.id,
            studentId: user.id,
            industryId: industry.id,
            choice: COLLAB_CHOICE.REJECTED,
            updatedAt,
          },
        ]);
      }
      showToast('Industry moved to your rejected list', 'info');
    } catch (err) {
      showToast(err.message || 'Could not update preference', 'error');
    }
  };

  const handleUndoRejectIndustry = (industryId) => {
    if (!user || user.role !== ROLES.STUDENT) return;
    try {
      const latestCollabs = getCollaborations().filter(
        (c) =>
          !(
            c.problemId === problem.id &&
            c.studentId === user.id &&
            c.industryId === industryId &&
            c.choice === COLLAB_CHOICE.REJECTED
          )
      );
      saveCollaborations(latestCollabs);
      showToast('Industry restored to relevant list', 'info');
    } catch (err) {
      showToast(err.message || 'Could not undo rejection', 'error');
    }
  };

  // Partition relevant industries for student view
  const activeRelevantIndustries = [];
  const rejectedIndustries = [];
  if (user?.role === ROLES.STUDENT) {
    for (const ind of relevantIndustries) {
      const collab = collaborations.find(
        (c) =>
          c.problemId === problem.id &&
          c.studentId === user.id &&
          c.industryId === ind.id
      );
      if (collab?.choice === COLLAB_CHOICE.REJECTED) {
        rejectedIndustries.push(ind);
      } else {
        activeRelevantIndustries.push({ industry: ind, collab });
      }
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB]"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="aspect-[16/9] max-h-[420px] w-full bg-slate-100">
          <img
            src={problem.photoUrl}
            alt={problem.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
                  <FiTag className="w-3.5 h-3.5" />
                  {problem.category}
                </span>
                {(user?.role === ROLES.ADMIN || user?.id === problem.citizenId) && (
                  <StatusBadge status={problem.status} />
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {problem.title}
              </h1>
            </div>

            {/* Role Action Button */}
            {user?.role === ROLES.STUDENT && problem.status === PROBLEM_STATUS.APPROVED && (
              <div className="shrink-0">
                {myWork ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border ${
                        myWork.status === WORK_STATUS.COMPLETED
                          ? 'bg-green-50 text-[#16A34A] border-green-200'
                          : 'bg-blue-50 text-[#2563EB] border-blue-200'
                      }`}
                    >
                      <FiCheckCircle className="w-4 h-4" />
                      {myWork.status === WORK_STATUS.COMPLETED ? 'Completed' : 'Already working'}
                    </span>
                    <Link
                      to="/student/my-work"
                      className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
                    >
                      Go to My Work
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmInterestOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#16A34A] hover:bg-green-700 shadow-xs"
                  >
                    <FiCheckCircle className="w-4 h-4" />
                    Interested
                  </button>
                )}
              </div>
            )}

            {user?.role === ROLES.INDUSTRY && problem.status === PROBLEM_STATUS.APPROVED && (
              <Link
                to={`/industry/suggestions?problemId=${problem.id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 shadow-xs"
              >
                <FiMessageSquare className="w-4 h-4" />
                Add Suggestion
              </Link>
            )}
          </div>

          {/* Metadata strip — NEVER show citizen email/phone to students or industry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm">
            <div className="flex items-center gap-2 text-slate-700">
              <FiMapPin className="w-4 h-4 text-[#2563EB] shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">Affected Area</p>
                <p className="font-semibold truncate">{problem.areaName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <FiUsers className="w-4 h-4 text-[#2563EB] shrink-0" />
              <div>
                <p className="text-[11px] text-slate-500">People Affected</p>
                <p className="font-semibold">~{problem.peopleAffected} people</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <FiCalendar className="w-4 h-4 text-[#2563EB] shrink-0" />
              <div>
                <p className="text-[11px] text-slate-500">Reported On</p>
                <p className="font-semibold">{formatDate(problem.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <FiUser className="w-4 h-4 text-[#2563EB] shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">Reported By</p>
                <p className="font-semibold truncate">{getPublicAuthorName(problem.citizenId)}</p>
              </div>
            </div>
          </div>

          {problem.status === PROBLEM_STATUS.REJECTED && problem.rejectReason && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              <strong>Rejection Reason:</strong> {problem.rejectReason}
            </div>
          )}

          {/* Counts */}
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-50 text-[#2563EB] border border-blue-200">
              <FiUsers className="w-4 h-4" />
              {counts.working} {counts.working === 1 ? 'student' : 'students'} working
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-green-50 text-[#16A34A] border border-green-200">
              <FiCheckCircle className="w-4 h-4" />
              {counts.completed} completed
            </span>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Problem Description</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {problem.description}
            </p>
          </div>

          {/* Map */}
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Pinned Location</h2>
            <MapPicker value={problem.location} readOnly heightClass="h-72" />
          </div>
        </div>
      </div>

      {/* Relevant Industries (for Students on Approved Problems) */}
      {user?.role === ROLES.STUDENT && problem.status === PROBLEM_STATUS.APPROVED && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Relevant Industries</h2>
            <p className="text-sm text-slate-600 mt-1">
              Industries working in <strong>{problem.category}</strong>.{' '}
              {!myWork
                ? 'Click "Interested" above to start working and enable collaboration.'
                : 'Accept an industry to start a direct collaboration chat (optional — you may collaborate with multiple industries).'}
            </p>
          </div>

          {relevantIndustries.length === 0 ? (
            <EmptyState
              icon={FiBriefcase}
              title="No industry in this field yet"
              description={`No registered industry currently covers ${problem.category}.`}
            />
          ) : (
            <>
              {activeRelevantIndustries.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeRelevantIndustries.map(({ industry, collab }) => {
                    const industrySuggestion = suggestions.find(
                      (s) => s.industryId === industry.id
                    );
                    const isAccepted = collab?.choice === COLLAB_CHOICE.ACCEPTED;
                    const existingChat = chats.find(
                      (c) =>
                        c.problemId === problem.id &&
                        c.studentId === user.id &&
                        c.industryId === industry.id
                    );

                    const ratingSummary = getIndustryRatingSummary(industry.id, reviews);

                    return (
                      <div
                        key={industry.id}
                        className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-base font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                                <FiBriefcase className="w-4 h-4 text-[#2563EB]" />
                                <span>{getDisplayIndustryName(industry)}</span>
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 ml-1">
                                  <FiStar
                                    className={`w-3.5 h-3.5 ${
                                      ratingSummary.count > 0
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-300'
                                    }`}
                                  />
                                  {ratingSummary.count > 0
                                    ? `${ratingSummary.average.toFixed(1)} (${ratingSummary.count})`
                                    : 'No reviews yet'}
                                </span>
                              </h3>
                              <p className="text-xs text-slate-500">
                                Contact: {industry.removed ? 'Removed user' : industry.name}
                              </p>
                            </div>
                            {isAccepted && <StatusBadge status="Accepted" />}
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {industry.industryFields?.map((field) => (
                              <span
                                key={field}
                                className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                  field === problem.category
                                    ? 'bg-green-50 text-[#16A34A] border-green-200'
                                    : 'bg-white text-slate-600 border-slate-200'
                                }`}
                              >
                                {field}
                              </span>
                            ))}
                          </div>

                          {industrySuggestion ? (
                            <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed">
                              <span className="font-semibold text-slate-900 block mb-1">
                                Industry Suggestion:
                              </span>
                              {industrySuggestion.text}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500 italic">
                              No suggestion posted on this problem yet — you can still collaborate!
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                          {isAccepted && existingChat ? (
                            <Link
                              to={`/student/chats?chatId=${existingChat.id}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
                            >
                              <FiMessageCircle className="w-3.5 h-3.5" />
                              Open chat
                            </Link>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={!myWork}
                                onClick={() => handleAcceptIndustry(industry)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#16A34A] text-white hover:bg-green-700 disabled:opacity-45 disabled:cursor-not-allowed"
                              >
                                <FiCheck className="w-3.5 h-3.5" />
                                Accept
                              </button>
                              <button
                                type="button"
                                disabled={!myWork}
                                onClick={() => handleRejectIndustry(industry)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-45 disabled:cursor-not-allowed"
                              >
                                <FiX className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  All matching industries are currently in your rejected list below.
                </p>
              )}

              {/* Rejected Industries list (student & problem specific, with Undo) */}
              {rejectedIndustries.length > 0 && (
                <div className="pt-4 border-t border-slate-200">
                  <h3 className="text-sm font-bold text-slate-700 mb-2.5">
                    Rejected Industries (visible only to you)
                  </h3>
                  <div className="space-y-2">
                    {rejectedIndustries.map((ind) => (
                      <div
                        key={ind.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {getDisplayIndustryName(ind)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {ind.industryFields?.join(', ')}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleUndoRejectIndustry(ind.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                        >
                          <FiRotateCcw className="w-3.5 h-3.5" />
                          Undo
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Industry Suggestions (visible to logged-in users) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Industry Suggestions</h2>
        {!user ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
            Please{' '}
            <Link to="/login" className="text-[#2563EB] font-semibold hover:underline">
              log in
            </Link>{' '}
            to view industry suggestions on this problem.
          </div>
        ) : suggestions.length === 0 ? (
          <EmptyState
            icon={FiMessageSquare}
            title="No suggestions yet"
            description="No industry partner has added a suggestion for this problem yet."
          />
        ) : (
          <div className="space-y-3">
            {suggestions.map((sug) => {
              const ind = users.find((u) => u.id === sug.industryId);
              const indRating = ind ? getIndustryRatingSummary(ind.id, reviews) : { average: 0, count: 0 };
              return (
                <div
                  key={sug.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
                        <FiBriefcase className="w-4 h-4 text-[#2563EB]" />
                        {getDisplayIndustryName(ind)}
                      </span>
                      {ind && !ind.removed && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                          <FiStar
                            className={`w-3.5 h-3.5 ${
                              indRating.count > 0
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                          {indRating.count > 0
                            ? `${indRating.average.toFixed(1)} (${indRating.count})`
                            : 'No reviews yet'}
                        </span>
                      )}
                      {ind?.industryFields?.map((f) => (
                        <span
                          key={f}
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-[#2563EB] border border-blue-100"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">{formatDate(sug.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{sug.text}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={confirmInterestOpen}
        title="Start working on this problem?"
        message={`Are you sure you want to start working on "${problem.title}"? Your status will be set to In Progress.`}
        confirmLabel="Yes, Start Working"
        variant="success"
        onConfirm={handleConfirmInterested}
        onCancel={() => setConfirmInterestOpen(false)}
      />
    </div>
  );
}
