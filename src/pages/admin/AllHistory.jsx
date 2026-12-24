import { useCallback, useEffect, useState } from 'react';
import { FiSearch, FiMessageCircle, FiStar, FiTrash2, FiX, FiFlag } from 'react-icons/fi';
import {
  PROBLEM_CATEGORIES,
  PROBLEM_STATUS,
  REPORT_STATUS,
  ROLE_LABELS,
  ROLES,
} from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import { formatDate, trimText } from '../../utils/validators';
import AdminLayout from './AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import ChatWindow from '../../components/ChatWindow';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

const TABS = [
  { id: 'problems', label: 'Problems' },
  { id: 'users', label: 'Users' },
  { id: 'activity', label: 'Student Activity' },
  { id: 'suggestions', label: 'Industry Suggestions' },
  { id: 'collabs', label: 'Collab History' },
  { id: 'chats', label: 'Chat History' },
  { id: 'reports', label: 'Reports' },
  { id: 'reviews', label: 'Industry Reviews' },
];

export default function AllHistory() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('problems');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [userRoleFilter, setUserRoleFilter] = useState('All');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChatId, setSelectedChatId] = useState(null);

  const [userToRemove, setUserToRemove] = useState(null);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [adminNoteInput, setAdminNoteInput] = useState('');

  const loadActiveTab = useCallback(async () => {
    setLoading(true);
    try {
      let data = [];
      const q = search.trim();
      switch (activeTab) {
        case 'problems':
          data = await api.adminListProblems({
            status: statusFilter,
            category: categoryFilter,
            search: q,
          });
          break;
        case 'users':
          data = await api.adminListUsers({ role: userRoleFilter, search: q });
          break;
        case 'activity':
          data = await api.adminListWorks({
            status: statusFilter,
            category: categoryFilter,
            search: q,
          });
          break;
        case 'suggestions':
          data = await api.adminListSuggestions({ category: categoryFilter, search: q });
          break;
        case 'collabs':
          data = await api.adminListCollaborations({
            choice: statusFilter,
            category: categoryFilter,
            search: q,
          });
          break;
        case 'chats':
          data = await api.adminListChats({ category: categoryFilter, search: q });
          if (data?.length > 0 && !data.some((c) => c.id === selectedChatId)) {
            setSelectedChatId(data[0].id);
          }
          break;
        case 'reports':
          data = await api.adminListReports({ status: statusFilter, search: q });
          break;
        case 'reviews':
          data = await api.adminListReviews({ search: q });
          break;
        default:
          data = [];
      }
      setItems(data || []);
    } catch (err) {
      showToast(err.message || 'Could not load history', 'error');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, search, statusFilter, categoryFilter, userRoleFilter, selectedChatId, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadActiveTab();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadActiveTab]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setStatusFilter('All');
    setUserRoleFilter('All');
    setItems([]);
  };

  const handleConfirmRemoveUser = async () => {
    if (!userToRemove) return;
    try {
      await api.adminRemoveUser(userToRemove.id);
      showToast(`${userToRemove.name} has been removed`, 'success');
      setUserToRemove(null);
      await loadActiveTab();
    } catch (err) {
      showToast(err.message || 'Could not remove user', 'error');
    }
  };

  const handleCollegeReview = async (student, decision) => {
    try {
      await api.adminReviewCollege(student.id, decision);
      showToast(
        decision === 'approve' ? 'College request approved' : 'College request rejected',
        'success'
      );
      await loadActiveTab();
    } catch (err) {
      showToast(err.message || 'Could not review college request', 'error');
    }
  };

  const handleOpenReport = (rep) => {
    setSelectedReport(rep);
    setAdminNoteInput(rep.adminNote || '');
  };

  const handleResolveReport = async (nextStatus) => {
    if (!selectedReport) return;
    try {
      await api.adminUpdateReport(selectedReport.id, {
        status: nextStatus,
        adminNote: trimText(adminNoteInput),
      });
      showToast(
        nextStatus === REPORT_STATUS.RESOLVED ? 'Report marked as Resolved' : 'Report dismissed',
        'success'
      );
      setSelectedReport(null);
      setAdminNoteInput('');
      await loadActiveTab();
    } catch (err) {
      showToast(err.message || 'Could not update report', 'error');
    }
  };

  const handleConfirmDeleteReview = async () => {
    if (!reviewToDelete) return;
    try {
      await api.adminDeleteReview(reviewToDelete.id);
      showToast('Review deleted', 'success');
      setReviewToDelete(null);
      await loadActiveTab();
    } catch (err) {
      showToast(err.message || 'Could not delete review', 'error');
    }
  };

  const selectedChat = activeTab === 'chats' ? items.find((c) => c.id === selectedChatId) || null : null;

  return (
    <AdminLayout
      title="All History"
      subtitle="Audit all problems, users, student activity, industry suggestions, collaborations, and read-only chats."
    >
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleTabChange(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search history..."
            aria-label="Search history"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        {(activeTab === 'problems' ||
          activeTab === 'activity' ||
          activeTab === 'collabs' ||
          activeTab === 'reports') && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="sm:w-44 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="All">All Statuses</option>
            {activeTab === 'problems' &&
              Object.values(PROBLEM_STATUS).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            {activeTab === 'activity' && (
              <>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </>
            )}
            {activeTab === 'collabs' && (
              <>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
              </>
            )}
            {activeTab === 'reports' && (
              <>
                <option value={REPORT_STATUS.PENDING}>Pending</option>
                <option value={REPORT_STATUS.RESOLVED}>Resolved</option>
                <option value={REPORT_STATUS.DISMISSED}>Dismissed</option>
              </>
            )}
          </select>
        )}

        {activeTab === 'users' && (
          <select
            value={userRoleFilter}
            onChange={(e) => setUserRoleFilter(e.target.value)}
            aria-label="Filter by user role"
            className="sm:w-44 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="All">All Roles</option>
            <option value={ROLES.STUDENT}>Students</option>
            <option value={ROLES.INDUSTRY}>Industries</option>
            <option value={ROLES.CITIZEN}>Citizens</option>
          </select>
        )}

        {activeTab !== 'users' && activeTab !== 'reports' && activeTab !== 'reviews' && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="sm:w-52 px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="All">All Categories</option>
            {PROBLEM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Loading {activeTab}...
        </div>
      ) : (
        <>
          {activeTab === 'problems' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {items.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No matching problems found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Problem</th>
                        <th className="py-3 px-4 font-semibold">Category</th>
                        <th className="py-3 px-4 font-semibold">Submitted By</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Verify Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium text-slate-900">{p.title}</td>
                          <td className="py-3 px-4 text-slate-600">{p.category}</td>
                          <td className="py-3 px-4 text-slate-600">{p.citizenName || 'Citizen'}</td>
                          <td className="py-3 px-4">
                            <StatusBadge status={p.status} />
                          </td>
                          <td className="py-3 px-4 text-slate-500">{formatDate(p.verifiedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {items.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No matching users found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Name</th>
                        <th className="py-3 px-4 font-semibold">Role</th>
                        <th className="py-3 px-4 font-semibold">Email / Phone</th>
                        <th className="py-3 px-4 font-semibold">Details</th>
                        <th className="py-3 px-4 font-semibold">Joined</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((u) => {
                        const canRemove = u.role !== ROLES.ADMIN && u.id !== currentUser?.id;
                        return (
                          <tr key={u.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-medium text-slate-900">{u.name}</td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                                {ROLE_LABELS[u.role]}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600">
                              <div>{u.email}</div>
                              <div className="text-slate-400">{u.phone}</div>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600">
                              {u.role === ROLES.STUDENT && (
                                <div className="space-y-1">
                                  <div>Dept: {u.department}</div>
                                  <div>
                                    College: {u.collegeName || u.collegeRequestName || 'Not provided'}
                                    {' · '}
                                    {u.collegeVerificationStatus === 'verified'
                                      ? 'Verified'
                                      : u.collegeVerificationStatus === 'pending'
                                        ? 'Pending review'
                                        : u.collegeVerificationStatus === 'rejected'
                                          ? 'Request rejected'
                                          : 'Not verified'}
                                  </div>
                                  {u.collegeVerificationStatus === 'pending' && (
                                    <div className="rounded-lg bg-amber-50 p-2 text-amber-900">
                                      <div>Submitted college: {u.collegeRequestName}</div>
                                      <div>College email: {u.collegeRequestEmail}</div>
                                      <div className="mt-2 flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() => handleCollegeReview(u, 'approve')}
                                          className="rounded-md bg-green-700 px-2 py-1 font-semibold text-white hover:bg-green-800"
                                        >
                                          Approve
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleCollegeReview(u, 'reject')}
                                          className="rounded-md border border-red-300 bg-white px-2 py-1 font-semibold text-red-700 hover:bg-red-50"
                                        >
                                          Reject
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                              {u.role === ROLES.INDUSTRY &&
                                `${u.companyName} (${(u.industryFields || []).join(', ')})`}
                              {u.role === ROLES.CITIZEN && 'Community Reporter'}
                            </td>
                            <td className="py-3 px-4 text-slate-500">{formatDate(u.createdAt)}</td>
                            <td className="py-3 px-4 text-right">
                              {canRemove && (
                                <button
                                  type="button"
                                  onClick={() => setUserToRemove(u)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                >
                                  <FiTrash2 className="w-3.5 h-3.5" />
                                  Remove
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {items.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No student activity found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Student</th>
                        <th className="py-3 px-4 font-semibold">Problem</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Started</th>
                        <th className="py-3 px-4 font-semibold">Completed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((w) => (
                        <tr key={w.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {w.studentRemoved ? 'Removed user' : w.studentName}
                            {!w.studentRemoved && w.studentDepartment
                              ? ` (${w.studentDepartment})`
                              : ''}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{w.problemTitle}</td>
                          <td className="py-3 px-4">
                            <StatusBadge status={w.status} />
                          </td>
                          <td className="py-3 px-4 text-slate-500">{formatDate(w.startedAt)}</td>
                          <td className="py-3 px-4 text-slate-500">{formatDate(w.completedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'suggestions' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-200">
              {items.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No suggestions found.</div>
              ) : (
                items.map((s) => (
                  <div key={s.id} className="p-4 sm:p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-slate-900">
                          {s.industryRemoved ? 'Removed user' : s.companyName || s.industryName}
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                          on <strong>{s.problemTitle || 'Problem'}</strong>
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">{formatDate(s.createdAt)}</span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{s.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'collabs' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {items.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No collaborations found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Student</th>
                        <th className="py-3 px-4 font-semibold">Industry</th>
                        <th className="py-3 px-4 font-semibold">Problem</th>
                        <th className="py-3 px-4 font-semibold">Choice</th>
                        <th className="py-3 px-4 font-semibold">Updated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {c.studentRemoved ? 'Removed user' : c.studentName}
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {c.industryRemoved ? 'Removed user' : c.industryName}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{c.problemTitle}</td>
                          <td className="py-3 px-4">
                            <StatusBadge status={c.choice} />
                          </td>
                          <td className="py-3 px-4 text-slate-500">{formatDate(c.updatedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'chats' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[480px]">
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col max-h-[520px]">
                <div className="p-3.5 border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                  Moderation Threads ({items.length})
                </div>
                <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
                  {items.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">No chat threads found.</div>
                  ) : (
                    items.map((c) => {
                      const isActive = c.id === selectedChatId;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedChatId(c.id)}
                          className={`w-full text-left p-3.5 transition-colors ${
                            isActive ? 'bg-blue-50 border-l-4 border-[#2563EB]' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {c.studentRemoved ? 'Removed user' : c.studentName} ↔{' '}
                              {c.industryRemoved ? 'Removed user' : c.industryName}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                              <FiMessageCircle className="w-3 h-3" />
                              {(c.messages || []).length}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 truncate mt-1">{c.problemTitle}</p>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="md:col-span-2 h-[520px]">
                {selectedChat ? (
                  <ChatWindow chat={selectedChat} readOnly />
                ) : (
                  <EmptyState
                    title="No chat selected"
                    description="Choose a chat thread to review messages."
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {items.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No industry reports found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Student</th>
                        <th className="py-3 px-4 font-semibold">Industry</th>
                        <th className="py-3 px-4 font-semibold">Reason</th>
                        <th className="py-3 px-4 font-semibold">Details</th>
                        <th className="py-3 px-4 font-semibold">Date</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((rep) => (
                        <tr key={rep.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {rep.studentRemoved ? 'Removed user' : rep.studentName}
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {rep.industryRemoved ? 'Removed user' : rep.industryName}
                          </td>
                          <td className="py-3 px-4 text-slate-700">{rep.reason}</td>
                          <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                            {rep.details}
                          </td>
                          <td className="py-3 px-4 text-slate-500">{formatDate(rep.createdAt)}</td>
                          <td className="py-3 px-4">
                            <StatusBadge status={rep.status} />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleOpenReport(rep)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
                            >
                              {rep.status === REPORT_STATUS.PENDING ? 'Review' : 'View'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-200">
              {items.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No industry reviews found.</div>
              ) : (
                items.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {rev.industryRemoved ? 'Removed user' : rev.industryName}
                        </span>
                        <span className="text-xs text-slate-500">
                          rated by{' '}
                          <strong className="text-slate-700">
                            {rev.studentRemoved ? 'Removed user' : rev.studentName}
                          </strong>
                        </span>
                        <span className="text-xs text-slate-400">
                          • {formatDate(rev.updatedAt || rev.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FiStar
                            key={star}
                            className={`w-4 h-4 ${
                              star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-xs font-semibold text-slate-700">
                          {rev.rating}/5
                        </span>
                      </div>
                      {rev.reviewText && (
                        <p className="text-sm text-slate-700 leading-relaxed">{rev.reviewText}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setReviewToDelete(rev)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 shrink-0"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      {selectedReport && (
        <div
          className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-report-modal-title"
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <FiFlag className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="admin-report-modal-title" className="text-lg font-semibold text-slate-900">
                    Industry Report Details
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Submitted on {formatDate(selectedReport.createdAt)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label="Close report modal"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-slate-700">Student:</strong>{' '}
                  {selectedReport.studentRemoved ? 'Removed user' : selectedReport.studentName}
                </span>
                <StatusBadge status={selectedReport.status} />
              </div>
              <p>
                <strong className="text-slate-700">Industry:</strong>{' '}
                {selectedReport.industryRemoved ? 'Removed user' : selectedReport.industryName}
              </p>
              <p>
                <strong className="text-slate-700">Reason:</strong> {selectedReport.reason}
              </p>
              <p className="text-slate-700 whitespace-pre-line pt-1 border-t border-slate-200">
                {selectedReport.details}
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-report-note"
                className="block text-sm font-semibold text-slate-700 mb-1"
              >
                Admin Note
              </label>
              <textarea
                id="admin-report-note"
                rows={3}
                maxLength={500}
                value={adminNoteInput}
                onChange={(e) => setAdminNoteInput(e.target.value)}
                placeholder="Write a note for the student about how this report was handled..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleResolveReport(REPORT_STATUS.DISMISSED)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() => handleResolveReport(REPORT_STATUS.RESOLVED)}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-[#16A34A] text-white hover:bg-green-700"
              >
                Resolved
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(userToRemove)}
        title="Remove user?"
        message={
          userToRemove
            ? `Are you sure you want to remove ${userToRemove.name} (${userToRemove.email})? They will no longer be able to log in, and this action cannot be undone.`
            : ''
        }
        confirmLabel="Confirm Remove"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmRemoveUser}
        onCancel={() => setUserToRemove(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(reviewToDelete)}
        title="Delete review?"
        message="Are you sure you want to delete this industry review? This cannot be undone."
        confirmLabel="Delete Review"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDeleteReview}
        onCancel={() => setReviewToDelete(null)}
      />
    </AdminLayout>
  );
}
