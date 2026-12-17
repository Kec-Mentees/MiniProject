import { useEffect, useState } from 'react';
import { FiCheck, FiMapPin, FiUsers, FiX } from 'react-icons/fi';
import { PROBLEM_STATUS, REJECT_REASONS } from '../../data/constants';
import {
  DATA_UPDATED_EVENT,
  getDisplayUserName,
  getProblems,
  getUsers,
  saveProblems,
} from '../../utils/storage';
import { formatDate } from '../../utils/validators';
import AdminLayout from './AdminLayout';
import MapPicker from '../../components/MapPicker';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';

function PendingProblemReviewCard({ problem, citizen, onRequestVerify }) {
  const [decision, setDecision] = useState(''); // 'Approved' | 'Rejected'
  const [rejectReason, setRejectReason] = useState('');
  const [touched, setTouched] = useState({ decision: false, reason: false });

  const isReject = decision === PROBLEM_STATUS.REJECTED;
  const canSubmit =
    decision === PROBLEM_STATUS.APPROVED || (isReject && Boolean(rejectReason));

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ decision: true, reason: true });
    if (!canSubmit) return;
    onRequestVerify({
      problem,
      decision,
      rejectReason: isReject ? rejectReason : undefined,
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Left: Photo & Map */}
        <div className="p-5 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 space-y-4">
          <div className="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-white">
            <img
              src={problem.photoUrl}
              alt={problem.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-1.5">Pinned Map Location</p>
            <MapPicker value={problem.location} readOnly heightClass="h-52" />
          </div>
        </div>

        {/* Right: Details & Verification Form */}
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
                {problem.category}
              </span>
              <StatusBadge status={problem.status} />
            </div>

            <h2 className="text-xl font-bold text-slate-900">{problem.title}</h2>

            <div className="flex flex-wrap gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <FiMapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                {problem.areaName}
              </span>
              <span className="inline-flex items-center gap-1">
                <FiUsers className="w-3.5 h-3.5 text-[#2563EB]" />
                ~{problem.peopleAffected} people affected
              </span>
            </div>

            <div className="text-xs text-slate-500">
              Submitted by <strong className="text-slate-800">{getDisplayUserName(citizen, 'Citizen')}</strong>{' '}
              ({citizen?.removed ? 'Removed user' : citizen?.email || '—'}) on {formatDate(problem.createdAt)}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              {problem.description}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="pt-4 border-t border-slate-200 space-y-3">
            <div>
              <span className="block text-sm font-semibold text-slate-700 mb-1.5">
                Verification Decision <span className="text-red-500">*</span>
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setDecision(PROBLEM_STATUS.APPROVED);
                    setRejectReason('');
                    setTouched((t) => ({ ...t, decision: true }));
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                    decision === PROBLEM_STATUS.APPROVED
                      ? 'bg-[#16A34A] text-white border-[#16A34A]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-green-50'
                  }`}
                >
                  <FiCheck className="w-4 h-4" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDecision(PROBLEM_STATUS.REJECTED);
                    setTouched((t) => ({ ...t, decision: true }));
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                    decision === PROBLEM_STATUS.REJECTED
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-red-50'
                  }`}
                >
                  <FiX className="w-4 h-4" />
                  Reject
                </button>
              </div>
              {touched.decision && !decision && (
                <p className="mt-1 text-xs text-red-600">Please select Approve or Reject</p>
              )}
            </div>

            {isReject && (
              <div>
                <label
                  htmlFor={`reason-${problem.id}`}
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Reject Reason <span className="text-red-500">*</span>
                </label>
                <select
                  id={`reason-${problem.id}`}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, reason: true }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="">Select a rejection reason</option>
                  {REJECT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                {touched.reason && !rejectReason && (
                  <p className="mt-1 text-xs text-red-600">Reject reason is required</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              Submit Verification Decision
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function VerifyProblems() {
  const { showToast } = useToast();
  const [pendingProblems, setPendingProblems] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [pendingConfirm, setPendingConfirm] = useState(null);

  const loadData = () => {
    setPendingProblems(getProblems().filter((p) => p.status === PROBLEM_STATUS.PENDING));
    const map = {};
    for (const u of getUsers()) map[u.id] = u;
    setUsersMap(map);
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
  }, []);

  const handleConfirmDecision = () => {
    if (!pendingConfirm) return;
    const { problem, decision, rejectReason } = pendingConfirm;
    try {
      const all = getProblems();
      const updated = all.map((p) => {
        if (p.id !== problem.id) return p;
        // Decision cannot be changed afterwards
        if (p.status !== PROBLEM_STATUS.PENDING) return p;
        return {
          ...p,
          status: decision,
          rejectReason: decision === PROBLEM_STATUS.REJECTED ? rejectReason : undefined,
          verifiedAt: new Date().toISOString(),
        };
      });
      saveProblems(updated);
      setPendingConfirm(null);
      showToast(
        decision === PROBLEM_STATUS.APPROVED
          ? 'Problem approved and published!'
          : 'Problem rejected.',
        decision === PROBLEM_STATUS.APPROVED ? 'success' : 'info'
      );
    } catch (err) {
      showToast(err.message || 'Could not verify problem', 'error');
    }
  };

  return (
    <AdminLayout
      title="Verify Problems"
      subtitle="Review pending submissions carefully. Once approved or rejected, the decision cannot be changed."
    >
      {pendingProblems.length === 0 ? (
        <EmptyState
          title="No pending problems"
          description="All reported civic problems have been verified."
        />
      ) : (
        <div className="space-y-6">
          {pendingProblems.map((prob) => (
            <PendingProblemReviewCard
              key={prob.id}
              problem={prob}
              citizen={usersMap[prob.citizenId]}
              onRequestVerify={setPendingConfirm}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingConfirm)}
        title={
          pendingConfirm?.decision === PROBLEM_STATUS.APPROVED
            ? 'Approve this problem?'
            : 'Reject this problem?'
        }
        message={
          pendingConfirm?.decision === PROBLEM_STATUS.APPROVED
            ? `Approve "${pendingConfirm?.problem?.title}"? It will immediately become public. This decision cannot be changed afterwards.`
            : `Reject "${pendingConfirm?.problem?.title}" for "${pendingConfirm?.rejectReason}"? This decision cannot be changed afterwards.`
        }
        confirmLabel={
          pendingConfirm?.decision === PROBLEM_STATUS.APPROVED
            ? 'Confirm Approve'
            : 'Confirm Reject'
        }
        variant={pendingConfirm?.decision === PROBLEM_STATUS.APPROVED ? 'success' : 'danger'}
        onConfirm={handleConfirmDecision}
        onCancel={() => setPendingConfirm(null)}
      />
    </AdminLayout>
  );
}
