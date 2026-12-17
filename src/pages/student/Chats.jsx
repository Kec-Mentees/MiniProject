import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiEdit2, FiFlag, FiMessageCircle, FiStar, FiX } from 'react-icons/fi';
import { COLLAB_CHOICE, REPORT_REASONS, REPORT_STATUS } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  generateId,
  getChats,
  getCollaborations,
  getDisplayIndustryName,
  getIndustryRatingSummary,
  getIndustryReports,
  getIndustryReviews,
  getProblems,
  getUsers,
  saveChats,
  saveIndustryReports,
  saveIndustryReviews,
} from '../../utils/storage';
import { formatDate, formatTime, trimText } from '../../utils/validators';
import ChatWindow from '../../components/ChatWindow';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';

export default function StudentChats() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlChatId = searchParams.get('chatId');

  const [chats, setChats] = useState([]);
  const [collaborations, setCollaborations] = useState([]);
  const [reports, setReports] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [problemsMap, setProblemsMap] = useState({});
  const [selectedChatId, setSelectedChatId] = useState(urlChatId || null);
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(urlChatId));

  // Report modal state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportTouched, setReportTouched] = useState({ reason: false, details: false });

  // Rating form state
  const [ratingValue, setRatingValue] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [ratingError, setRatingError] = useState('');

  const loadData = () => {
    if (!user) return;
    const myChats = getChats().filter((c) => c.studentId === user.id);
    setChats(myChats);
    setCollaborations(getCollaborations());
    setReports(getIndustryReports());
    setReviews(getIndustryReviews());
    const uMap = {};
    for (const u of getUsers()) uMap[u.id] = u;
    setUsersMap(uMap);
    const pMap = {};
    for (const p of getProblems()) pMap[p.id] = p;
    setProblemsMap(pMap);

    if (urlChatId && myChats.some((c) => c.id === urlChatId)) {
      setSelectedChatId(urlChatId);
      setMobileShowChat(true);
    } else if (!selectedChatId && myChats.length > 0) {
      setSelectedChatId(myChats[0].id);
    }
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
  }, [user?.id, urlChatId]);

  const selectedChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId) || null,
    [chats, selectedChatId]
  );

  const selectedIndustry = selectedChat ? usersMap[selectedChat.industryId] : null;

  const selectedCollab = useMemo(() => {
    if (!selectedChat || !user) return null;
    return (
      collaborations.find(
        (c) =>
          c.problemId === selectedChat.problemId &&
          c.studentId === user.id &&
          c.industryId === selectedChat.industryId &&
          c.choice === COLLAB_CHOICE.ACCEPTED
      ) || null
    );
  }, [collaborations, selectedChat, user]);

  const activeCollabId = selectedCollab?.id || selectedChat?.id || '';

  const collabReports = useMemo(() => {
    if (!selectedChat || !user) return [];
    return reports
      .filter(
        (r) =>
          r.studentId === user.id &&
          (r.collaborationId === activeCollabId ||
            (r.industryId === selectedChat.industryId && r.problemId === selectedChat.problemId))
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [reports, selectedChat, user, activeCollabId]);

  const hasPendingReport = collabReports.some((r) => r.status === REPORT_STATUS.PENDING);

  const myReview = useMemo(() => {
    if (!selectedChat || !user) return null;
    return (
      reviews.find(
        (r) => r.studentId === user.id && r.industryId === selectedChat.industryId
      ) || null
    );
  }, [reviews, selectedChat, user]);

  const selectedIndustryRating = useMemo(() => {
    if (!selectedChat) return { average: 0, count: 0 };
    return getIndustryRatingSummary(selectedChat.industryId, reviews);
  }, [selectedChat, reviews]);

  useEffect(() => {
    if (myReview) {
      setRatingValue(myReview.rating);
      setReviewText(myReview.reviewText || '');
    } else {
      setRatingValue(0);
      setReviewText('');
    }
    setIsEditingReview(false);
    setRatingError('');
  }, [selectedChatId, myReview?.id, myReview?.rating, myReview?.reviewText]);

  const handleSelectChat = (chatId) => {
    setSelectedChatId(chatId);
    setMobileShowChat(true);
    setSearchParams({ chatId }, { replace: true });
  };

  const openReportModal = () => {
    setReportReason('');
    setReportDetails('');
    setReportTouched({ reason: false, details: false });
    setReportModalOpen(true);
  };

  const trimmedReportDetails = trimText(reportDetails);
  const reportDetailsError = !trimmedReportDetails
    ? 'Please enter details about the issue'
    : trimmedReportDetails.length < 20
    ? 'Details must be at least 20 characters'
    : trimmedReportDetails.length > 500
    ? 'Details cannot exceed 500 characters'
    : '';

  const handleSubmitReport = (e) => {
    e.preventDefault();
    setReportTouched({ reason: true, details: true });
    if (!selectedChat || !user || hasPendingReport) return;
    if (!reportReason || reportDetailsError) return;

    try {
      const latest = getIndustryReports();
      const duplicatePending = latest.some(
        (r) =>
          r.studentId === user.id &&
          r.collaborationId === activeCollabId &&
          r.status === REPORT_STATUS.PENDING
      );
      if (duplicatePending) {
        showToast('You already have a pending report for this collaboration', 'error');
        setReportModalOpen(false);
        return;
      }

      const newReport = {
        id: generateId('rep'),
        studentId: user.id,
        industryId: selectedChat.industryId,
        collaborationId: activeCollabId,
        problemId: selectedChat.problemId,
        reason: reportReason,
        details: trimmedReportDetails,
        createdAt: new Date().toISOString(),
        status: REPORT_STATUS.PENDING,
        adminNote: '',
        resolvedAt: '',
      };
      saveIndustryReports([newReport, ...latest]);
      setReportModalOpen(false);
      showToast('Report submitted to admin', 'success');
    } catch (err) {
      showToast(err.message || 'Could not submit report', 'error');
    }
  };

  const handleSaveRating = (e) => {
    e.preventDefault();
    if (!selectedChat || !user) return;
    if (ratingValue < 1 || ratingValue > 5) {
      setRatingError('Please select a star rating from 1 to 5');
      return;
    }
    const cleanReview = trimText(reviewText);
    if (cleanReview.length > 300) {
      setRatingError('Review cannot exceed 300 characters');
      return;
    }

    try {
      const latest = getIndustryReviews();
      const now = new Date().toISOString();
      const existingIdx = latest.findIndex(
        (r) => r.studentId === user.id && r.industryId === selectedChat.industryId
      );
      if (existingIdx >= 0) {
        latest[existingIdx] = {
          ...latest[existingIdx],
          rating: ratingValue,
          reviewText: cleanReview,
          updatedAt: now,
        };
        saveIndustryReviews([...latest]);
        showToast('Rating updated successfully', 'success');
      } else {
        saveIndustryReviews([
          {
            id: generateId('rev'),
            industryId: selectedChat.industryId,
            studentId: user.id,
            rating: ratingValue,
            reviewText: cleanReview,
            createdAt: now,
            updatedAt: now,
          },
          ...latest,
        ]);
        showToast('Rating submitted successfully', 'success');
      }
      setIsEditingReview(false);
      setRatingError('');
    } catch (err) {
      showToast(err.message || 'Could not save rating', 'error');
    }
  };

  const handleSendMessage = (chatId, text) => {
    try {
      const allChats = getChats();
      const updated = allChats.map((c) => {
        if (c.id !== chatId) return c;
        return {
          ...c,
          messages: [
            ...c.messages,
            {
              id: generateId('msg'),
              senderId: user.id,
              text,
              sentAt: new Date().toISOString(),
            },
          ],
        };
      });
      saveChats(updated);
    } catch (err) {
      showToast(err.message || 'Could not send message', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Industry Collaboration Chats</h1>
        <p className="text-sm text-slate-600">
          Direct 1-to-1 chats with industry partners you accepted for your active problems.
        </p>
      </div>

      {chats.length === 0 ? (
        <EmptyState
          icon={FiMessageCircle}
          title="No chats yet"
          description="Open an approved problem, click Interested, and Accept a relevant industry to start chatting."
          action={
            <Link
              to="/student/browse"
              className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
            >
              Browse Problems
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[72vh] min-h-[480px]">
          {/* Chat List */}
          <div
            className={`bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col shadow-sm ${
              mobileShowChat ? 'hidden md:flex' : 'flex'
            }`}
          >
            <div className="p-3.5 border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
              Conversations ({chats.length})
            </div>
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
              {chats.map((c) => {
                const industry = usersMap[c.industryId];
                const problem = problemsMap[c.problemId];
                const lastMsg = c.messages[c.messages.length - 1];
                const isActive = c.id === selectedChatId;
                const indSummary = getIndustryRatingSummary(c.industryId, reviews);

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectChat(c.id)}
                    className={`w-full text-left p-4 transition-colors ${
                      isActive ? 'bg-blue-50 border-l-4 border-[#2563EB]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {getDisplayIndustryName(industry, 'Industry')}
                      </span>
                      {lastMsg && (
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {formatTime(lastMsg.sentAt)}
                        </span>
                      )}
                    </div>
                    {!industry?.removed && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                        <FiStar
                          className={`w-3 h-3 ${
                            indSummary.count > 0
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                        <span>
                          {indSummary.count > 0
                            ? `${indSummary.average.toFixed(1)} (${indSummary.count})`
                            : 'No reviews yet'}
                        </span>
                      </div>
                    )}
                    <p className="text-xs font-medium text-[#2563EB] truncate mt-0.5">
                      {problem?.title || 'Problem'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-1">
                      {lastMsg ? lastMsg.text : 'No messages yet'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chat */}
          <div
            className={`md:col-span-2 h-full ${
              mobileShowChat ? 'block' : 'hidden md:block'
            }`}
          >
            <ChatWindow
              chat={selectedChat}
              problem={selectedChat ? problemsMap[selectedChat.problemId] : null}
              student={user}
              industry={selectedChat ? usersMap[selectedChat.industryId] : null}
              currentUser={user}
              onSendMessage={handleSendMessage}
              onBack={() => setMobileShowChat(false)}
            />
          </div>
        </div>
      )}

      {/* Collaboration Rating & Report Panel */}
      {selectedChat && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  {getDisplayIndustryName(selectedIndustry, 'Industry')}
                </h2>
                {!selectedIndustry?.removed && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                    <FiStar
                      className={`w-3.5 h-3.5 ${
                        selectedIndustryRating.count > 0
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                    {selectedIndustryRating.count > 0
                      ? `${selectedIndustryRating.average.toFixed(1)} (${selectedIndustryRating.count} ${
                          selectedIndustryRating.count === 1 ? 'review' : 'reviews'
                        })`
                      : 'No reviews yet'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Share a rating for this industry partner or report issues to admin.
              </p>
            </div>

            {!selectedIndustry?.removed && (
              <button
                type="button"
                disabled={hasPendingReport}
                onClick={openReportModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiFlag className="w-3.5 h-3.5" />
                {hasPendingReport ? 'Report Pending' : 'Report Industry'}
              </button>
            )}
          </div>

          {/* Student's Report Status */}
          {collabReports.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Your Industry Reports
              </h3>
              <div className="space-y-2">
                {collabReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">{rep.reason}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500">
                          {formatDate(rep.createdAt)}
                        </span>
                        <StatusBadge status={rep.status} />
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">{rep.details}</p>
                    {rep.adminNote && (
                      <div className="mt-1.5 p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">Admin note:</span>{' '}
                        {rep.adminNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rate this Industry */}
          {!selectedIndustry?.removed && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">Rate this Industry</h3>
                {myReview && !isEditingReview && (
                  <button
                    type="button"
                    onClick={() => setIsEditingReview(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                )}
              </div>

              {myReview && !isEditingReview ? (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FiStar
                        key={star}
                        className={`w-4 h-4 ${
                          star <= myReview.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                    <span className="ml-1.5 text-xs font-semibold text-slate-700">
                      {myReview.rating}/5
                    </span>
                  </div>
                  {myReview.reviewText && (
                    <p className="text-xs text-slate-700 leading-relaxed">{myReview.reviewText}</p>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSaveRating} className="space-y-3">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Your Rating <span className="text-red-500">*</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => {
                            setRatingValue(star);
                            if (ratingError) setRatingError('');
                          }}
                          aria-label={`Rate ${star} ${star === 1 ? 'star' : 'stars'}`}
                          className="p-1 rounded-md hover:bg-amber-50 transition-colors"
                        >
                          <FiStar
                            className={`w-6 h-6 ${
                              star <= ratingValue
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                      {ratingValue > 0 && (
                        <span className="ml-2 text-xs font-semibold text-slate-600">
                          {ratingValue}/5
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="industry-review-text"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Review <span className="font-normal text-slate-500">(optional, max 300 characters)</span>
                    </label>
                    <textarea
                      id="industry-review-text"
                      rows={2}
                      maxLength={300}
                      value={reviewText}
                      onChange={(e) => {
                        setReviewText(e.target.value);
                        if (ratingError) setRatingError('');
                      }}
                      placeholder="Share your collaboration experience with this industry..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                    <div className="flex justify-end mt-1 text-[11px] text-slate-400">
                      {reviewText.length}/300
                    </div>
                  </div>

                  {ratingError && <p className="text-xs text-red-600">{ratingError}</p>}

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700 transition-colors"
                    >
                      Submit
                    </button>
                    {myReview && (
                      <button
                        type="button"
                        onClick={() => {
                          setRatingValue(myReview.rating);
                          setReviewText(myReview.reviewText || '');
                          setIsEditingReview(false);
                          setRatingError('');
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Report Industry Modal */}
      {reportModalOpen && selectedChat && (
        <div
          className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-industry-title"
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <FiFlag className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="report-industry-title" className="text-lg font-semibold text-slate-900">
                    Report Industry
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {getDisplayIndustryName(selectedIndustry, 'Industry')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="report-reason"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Reason <span className="text-red-500">*</span>
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  onBlur={() => setReportTouched((t) => ({ ...t, reason: true }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="">Select a reason</option>
                  {REPORT_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
                {reportTouched.reason && !reportReason && (
                  <p className="mt-1 text-xs text-red-600">Please select a reason</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="report-details"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="report-details"
                  rows={4}
                  maxLength={500}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  onBlur={() => setReportTouched((t) => ({ ...t, details: true }))}
                  placeholder="Describe what happened (20–500 characters)..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-red-600">
                    {reportTouched.details && reportDetailsError ? reportDetailsError : ''}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {reportDetails.length}/500
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-[#2563EB] text-white hover:bg-blue-700"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
