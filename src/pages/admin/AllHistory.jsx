import { useEffect, useMemo, useState } from 'react';
import { FiSearch, FiMessageCircle, FiStar, FiTrash2, FiX, FiFlag } from 'react-icons/fi';
import {
  PROBLEM_CATEGORIES,
  PROBLEM_STATUS,
  REPORT_STATUS,
  ROLE_LABELS,
  ROLES,
} from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  getChats,
  getCollaborations,
  getDisplayIndustryName,
  getDisplayUserName,
  getIndustryReports,
  getIndustryReviews,
  getProblems,
  getSuggestions,
  getUsers,
  getWorks,
  removeUserById,
  saveIndustryReports,
  saveIndustryReviews,
} from '../../utils/storage';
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

  const [problems, setProblems] = useState([]);
  const [users, setUsers] = useState([]);
  const [works, setWorks] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [collaborations, setCollaborations] = useState([]);
  const [chats, setChats] = useState([]);
  const [reports, setReports] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);

  // Action modals
  const [userToRemove, setUserToRemove] = useState(null);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [adminNoteInput, setAdminNoteInput] = useState('');

  const loadData = () => {
    setProblems(getProblems());
    setUsers(getUsers());
    setWorks(getWorks());
    setSuggestions(getSuggestions());
    setCollaborations(getCollaborations());
    setReports(getIndustryReports());
    setReviews(getIndustryReviews());
    const allChats = getChats();
    setChats(allChats);
    if (!selectedChatId && allChats.length > 0) {
      setSelectedChatId(allChats[0].id);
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
  }, []);

  const usersMap = useMemo(() => {
    const m = {};
    for (const u of users) m[u.id] = u;
    return m;
  }, [users]);

  const problemsMap = useMemo(() => {
    const m = {};
    for (const p of problems) m[p.id] = p;
    return m;
  }, [problems]);

  const q = search.trim().toLowerCase();

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (!q) return true;
      const citizen = usersMap[p.citizenId];
      return (
        p.title.toLowerCase().includes(q) ||
        p.areaName.toLowerCase().includes(q) ||
        (citizen?.name || '').toLowerCase().includes(q)
      );
    });
  }, [problems, statusFilter, categoryFilter, q, usersMap]);

  const filteredUsers = useMemo(() => {
    return users
      .filter((u) => !u.removed && u.role !== ROLES.ADMIN)
      .filter((u) => {
        if (userRoleFilter !== 'All' && u.role !== userRoleFilter) return false;
        if (!q) return true;
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.companyName || '').toLowerCase().includes(q) ||
          (u.department || '').toLowerCase().includes(q)
        );
      });
  }, [users, userRoleFilter, q]);

  const filteredWorks = useMemo(() => {
    return works.filter((w) => {
      const prob = problemsMap[w.problemId];
      const stu = usersMap[w.studentId];
      if (statusFilter !== 'All' && w.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && prob?.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        (prob?.title || '').toLowerCase().includes(q) ||
        (stu?.name || '').toLowerCase().includes(q)
      );
    });
  }, [works, statusFilter, categoryFilter, q, problemsMap, usersMap]);

  const filteredSuggestions = useMemo(() => {
    return suggestions.filter((s) => {
      const prob = problemsMap[s.problemId];
      const ind = usersMap[s.industryId];
      if (categoryFilter !== 'All' && prob?.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.text.toLowerCase().includes(q) ||
        (prob?.title || '').toLowerCase().includes(q) ||
        (ind?.companyName || ind?.name || '').toLowerCase().includes(q)
      );
    });
  }, [suggestions, categoryFilter, q, problemsMap, usersMap]);

  const filteredCollabs = useMemo(() => {
    return collaborations.filter((c) => {
      const prob = problemsMap[c.problemId];
      const stu = usersMap[c.studentId];
      const ind = usersMap[c.industryId];
      if (statusFilter !== 'All' && c.choice !== statusFilter) return false;
      if (categoryFilter !== 'All' && prob?.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        (prob?.title || '').toLowerCase().includes(q) ||
        (stu?.name || '').toLowerCase().includes(q) ||
        (ind?.companyName || ind?.name || '').toLowerCase().includes(q)
      );
    });
  }, [collaborations, statusFilter, categoryFilter, q, problemsMap, usersMap]);

  const filteredChats = useMemo(() => {
    return chats.filter((c) => {
      const prob = problemsMap[c.problemId];
      const stu = usersMap[c.studentId];
      const ind = usersMap[c.industryId];
      if (categoryFilter !== 'All' && prob?.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        (prob?.title || '').toLowerCase().includes(q) ||
        (stu?.name || '').toLowerCase().includes(q) ||
        (ind?.companyName || ind?.name || '').toLowerCase().includes(q)
      );
    });
  }, [chats, categoryFilter, q, problemsMap, usersMap]);

  const filteredReports = useMemo(() => {
    return [...reports]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .filter((r) => {
        if (statusFilter !== 'All' && r.status !== statusFilter) return false;
        if (!q) return true;
        const stu = usersMap[r.studentId];
        const ind = usersMap[r.industryId];
        return (
          (r.reason || '').toLowerCase().includes(q) ||
          (r.details || '').toLowerCase().includes(q) ||
          getDisplayUserName(stu, 'Student').toLowerCase().includes(q) ||
          getDisplayIndustryName(ind, 'Industry').toLowerCase().includes(q)
        );
      });
  }, [reports, statusFilter, q, usersMap]);

  const filteredReviews = useMemo(() => {
    return [...reviews]
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .filter((rev) => {
        if (!q) return true;
        const stu = usersMap[rev.studentId];
        const ind = usersMap[rev.industryId];
        return (
          (rev.reviewText || '').toLowerCase().includes(q) ||
          getDisplayUserName(stu, 'Student').toLowerCase().includes(q) ||
          getDisplayIndustryName(ind, 'Industry').toLowerCase().includes(q)
        );
      });
  }, [reviews, q, usersMap]);

  const selectedChat = chats.find((c) => c.id === selectedChatId) || null;

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setStatusFilter('All');
    setUserRoleFilter('All');
  };

  const handleConfirmRemoveUser = () => {
    if (!userToRemove) return;
    const res = removeUserById(userToRemove.id);
    if (res.ok) {
      showToast(`${userToRemove.name} has been removed`, 'success');
    } else {
      showToast(res.error || 'Could not remove user', 'error');
    }
    setUserToRemove(null);
  };

  const handleOpenReport = (rep) => {
    setSelectedReport(rep);
    setAdminNoteInput(rep.adminNote || '');
  };

  const handleResolveReport = (nextStatus) => {
    if (!selectedReport) return;
    try {
      const updated = getIndustryReports().map((r) =>
        r.id === selectedReport.id
          ? {
              ...r,
              status: nextStatus,
              adminNote: trimText(adminNoteInput),
              resolvedAt: new Date().toISOString(),
            }
          : r
      );
      saveIndustryReports(updated);
      showToast(
        nextStatus === REPORT_STATUS.RESOLVED ? 'Report marked as Resolved' : 'Report dismissed',
        'success'
      );
      setSelectedReport(null);
      setAdminNoteInput('');
    } catch (err) {
      showToast(err.message || 'Could not update report', 'error');
    }
  };

  const handleConfirmDeleteReview = () => {
    if (!reviewToDelete) return;
    try {
      const updated = getIndustryReviews().filter((r) => r.id !== reviewToDelete.id);
      saveIndustryReviews(updated);
      showToast('Review deleted', 'success');
    } catch (err) {
      showToast(err.message || 'Could not delete review', 'error');
    }
    setReviewToDelete(null);
  };

  return (
    <AdminLayout
      title="All History"
      subtitle="Audit all problems, users, student activity, industry suggestions, collaborations, and read-only chats."
    >
      {/* Tabs */}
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

      {/* Search & Filters */}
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

      {/* Tab Content */}
      {activeTab === 'problems' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {filteredProblems.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No matching problems found.</div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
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
                    {filteredProblems.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-slate-900">{p.title}</td>
                        <td className="py-3 px-4 text-slate-600">{p.category}</td>
                        <td className="py-3 px-4 text-slate-600">
                          {getDisplayUserName(usersMap[p.citizenId], 'Citizen')}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-3 px-4 text-slate-500">{formatDate(p.verifiedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-slate-200">
                {filteredProblems.map((p) => (
                  <div key={p.id} className="p-4 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">{p.title}</p>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="text-xs text-slate-600">{p.category}</p>
                    <p className="text-xs text-slate-500">
                      By: {getDisplayUserName(usersMap[p.citizenId], 'Citizen')} • Verified:{' '}
                      {formatDate(p.verifiedAt)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No matching users found.</div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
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
                    {filteredUsers.map((u) => {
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
                            {u.role === ROLES.STUDENT && `Dept: ${u.department}`}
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
              <div className="md:hidden divide-y divide-slate-200">
                {filteredUsers.map((u) => {
                  const canRemove = u.role !== ROLES.ADMIN && u.id !== currentUser?.id;
                  return (
                    <div key={u.id} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">{u.name}</p>
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100">
                          {ROLE_LABELS[u.role]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {u.email} • {u.phone}
                      </p>
                      {u.department && <p className="text-xs text-slate-500">Dept: {u.department}</p>}
                      {u.companyName && (
                        <p className="text-xs text-slate-500">
                          {u.companyName} • {(u.industryFields || []).join(', ')}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-slate-400">
                          Joined: {formatDate(u.createdAt)}
                        </span>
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
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {filteredWorks.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No student activity found.</div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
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
                    {filteredWorks.map((w) => {
                      const stu = usersMap[w.studentId];
                      const prob = problemsMap[w.problemId];
                      return (
                        <tr key={w.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {getDisplayUserName(stu, 'Student')}
                            {!stu?.removed && stu?.department ? ` (${stu.department})` : ''}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{prob?.title || 'Problem'}</td>
                          <td className="py-3 px-4">
                            <StatusBadge status={w.status} />
                          </td>
                          <td className="py-3 px-4 text-slate-500">{formatDate(w.startedAt)}</td>
                          <td className="py-3 px-4 text-slate-500">{formatDate(w.completedAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="md:hidden divide-y divide-slate-200">
                {filteredWorks.map((w) => {
                  const stu = usersMap[w.studentId];
                  const prob = problemsMap[w.problemId];
                  return (
                    <div key={w.id} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          {getDisplayUserName(stu, 'Student')}
                        </p>
                        <StatusBadge status={w.status} />
                      </div>
                      <p className="text-xs text-slate-700">{prob?.title || 'Problem'}</p>
                      <p className="text-xs text-slate-500">Started: {formatDate(w.startedAt)}</p>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'suggestions' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-200">
          {filteredSuggestions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No suggestions found.</div>
          ) : (
            filteredSuggestions.map((s) => {
              const ind = usersMap[s.industryId];
              const prob = problemsMap[s.problemId];
              return (
                <div key={s.id} className="p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-900">
                        {getDisplayIndustryName(ind, 'Industry')}
                      </span>
                      <span className="ml-2 text-xs text-slate-500">
                        on <strong>{prob?.title || 'Problem'}</strong>
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">{formatDate(s.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{s.text}</p>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'collabs' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {filteredCollabs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No collaborations found.</div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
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
                    {filteredCollabs.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-slate-900">
                          {getDisplayUserName(usersMap[c.studentId], 'Student')}
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {getDisplayIndustryName(usersMap[c.industryId], 'Industry')}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {problemsMap[c.problemId]?.title || 'Problem'}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={c.choice} />
                        </td>
                        <td className="py-3 px-4 text-slate-500">{formatDate(c.updatedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="md:hidden divide-y divide-slate-200">
                {filteredCollabs.map((c) => (
                  <div key={c.id} className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {getDisplayUserName(usersMap[c.studentId], 'Student')} ↔{' '}
                        {getDisplayIndustryName(usersMap[c.industryId], 'Industry')}
                      </p>
                      <StatusBadge status={c.choice} />
                    </div>
                    <p className="text-xs text-slate-600">{problemsMap[c.problemId]?.title}</p>
                    <p className="text-xs text-slate-400">{formatDate(c.updatedAt)}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'chats' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[480px]">
          {/* Chat Thread List */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col max-h-[520px]">
            <div className="p-3.5 border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
              Moderation Threads ({filteredChats.length})
            </div>
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
              {filteredChats.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">No chat threads found.</div>
              ) : (
                filteredChats.map((c) => {
                  const stu = usersMap[c.studentId];
                  const ind = usersMap[c.industryId];
                  const prob = problemsMap[c.problemId];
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
                          {getDisplayUserName(stu, 'Student')} ↔{' '}
                          {getDisplayIndustryName(ind, 'Industry')}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                          <FiMessageCircle className="w-3 h-3" />
                          {c.messages.length}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-1">
                        {prob?.title || 'Problem'}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Read-Only Chat Viewer */}
          <div className="md:col-span-2 h-[520px]">
            {selectedChat ? (
              <ChatWindow
                chat={selectedChat}
                problem={problemsMap[selectedChat.problemId]}
                student={usersMap[selectedChat.studentId]}
                industry={usersMap[selectedChat.industryId]}
                readOnly
              />
            ) : (
              <EmptyState title="No chat selected" description="Choose a chat thread to review messages." />
            )}
          </div>
        </div>
      )}
      {activeTab === 'reports' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {filteredReports.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No industry reports found.
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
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
                    {filteredReports.map((rep) => {
                      const stu = usersMap[rep.studentId];
                      const ind = usersMap[rep.industryId];
                      return (
                        <tr key={rep.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {getDisplayUserName(stu, 'Student')}
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {getDisplayIndustryName(ind, 'Industry')}
                          </td>
                          <td className="py-3 px-4 text-slate-700">{rep.reason}</td>
                          <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                            {rep.details}
                          </td>
                          <td className="py-3 px-4 text-slate-500">
                            {formatDate(rep.createdAt)}
                          </td>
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
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="md:hidden divide-y divide-slate-200">
                {filteredReports.map((rep) => {
                  const stu = usersMap[rep.studentId];
                  const ind = usersMap[rep.industryId];
                  return (
                    <div key={rep.id} className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          {getDisplayIndustryName(ind, 'Industry')}
                        </p>
                        <StatusBadge status={rep.status} />
                      </div>
                      <p className="text-xs text-slate-600">
                        Reported by: {getDisplayUserName(stu, 'Student')} • {formatDate(rep.createdAt)}
                      </p>
                      <p className="text-xs font-semibold text-slate-800">{rep.reason}</p>
                      <p className="text-xs text-slate-600">{rep.details}</p>
                      <button
                        type="button"
                        onClick={() => handleOpenReport(rep)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
                      >
                        {rep.status === REPORT_STATUS.PENDING ? 'Review' : 'View'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-200">
          {filteredReviews.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No industry reviews found.
            </div>
          ) : (
            filteredReviews.map((rev) => {
              const stu = usersMap[rev.studentId];
              const ind = usersMap[rev.industryId];
              return (
                <div
                  key={rev.id}
                  className="p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {getDisplayIndustryName(ind, 'Industry')}
                      </span>
                      <span className="text-xs text-slate-500">
                        rated by <strong className="text-slate-700">{getDisplayUserName(stu, 'Student')}</strong>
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
              );
            })
          )}
        </div>
      )}

      {/* Report Review Modal */}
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
                  <h3
                    id="admin-report-modal-title"
                    className="text-lg font-semibold text-slate-900"
                  >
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
                  {getDisplayUserName(usersMap[selectedReport.studentId], 'Student')}
                </span>
                <StatusBadge status={selectedReport.status} />
              </div>
              <p>
                <strong className="text-slate-700">Industry:</strong>{' '}
                {getDisplayIndustryName(usersMap[selectedReport.industryId], 'Industry')}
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

      {/* Confirm Remove User */}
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

      {/* Confirm Delete Review */}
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
