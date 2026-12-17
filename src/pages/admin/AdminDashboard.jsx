import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiUsers,
  FiBook,
  FiBriefcase,
  FiActivity,
  FiAward,
  FiFolder,
  FiMessageSquare,
} from 'react-icons/fi';
import { PROBLEM_STATUS, ROLES, WORK_STATUS } from '../../data/constants';
import {
  DATA_UPDATED_EVENT,
  getDisplayUserName,
  getProblems,
  getProjects,
  getSuggestions,
  getUsers,
  getWorks,
} from '../../utils/storage';
import { formatDate } from '../../utils/validators';
import AdminLayout from './AdminLayout';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    pendingProblems: 0,
    approvedProblems: 0,
    rejectedProblems: 0,
    citizens: 0,
    students: 0,
    industries: 0,
    studentsWorking: 0,
    completedWorks: 0,
    projects: 0,
    suggestions: 0,
  });
  const [recentPending, setRecentPending] = useState([]);
  const [usersMap, setUsersMap] = useState({});

  const loadData = () => {
    const problems = getProblems();
    const users = getUsers();
    const works = getWorks();
    const projects = getProjects();
    const suggestions = getSuggestions();

    const map = {};
    for (const u of users) map[u.id] = u;
    setUsersMap(map);

    setStats({
      pendingProblems: problems.filter((p) => p.status === PROBLEM_STATUS.PENDING).length,
      approvedProblems: problems.filter((p) => p.status === PROBLEM_STATUS.APPROVED).length,
      rejectedProblems: problems.filter((p) => p.status === PROBLEM_STATUS.REJECTED).length,
      citizens: users.filter((u) => u.role === ROLES.CITIZEN && !u.removed).length,
      students: users.filter((u) => u.role === ROLES.STUDENT && !u.removed).length,
      industries: users.filter((u) => u.role === ROLES.INDUSTRY && !u.removed).length,
      studentsWorking: works.filter((w) => w.status === WORK_STATUS.IN_PROGRESS).length,
      completedWorks: works.filter((w) => w.status === WORK_STATUS.COMPLETED).length,
      projects: projects.length,
      suggestions: suggestions.length,
    });

    setRecentPending(problems.filter((p) => p.status === PROBLEM_STATUS.PENDING));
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

  const countCards = [
    { label: 'Pending Problems', value: stats.pendingProblems, icon: FiClock, color: 'text-amber-700 bg-amber-50 border-amber-200' },
    { label: 'Approved Problems', value: stats.approvedProblems, icon: FiCheckCircle, color: 'text-green-700 bg-green-50 border-green-200' },
    { label: 'Rejected Problems', value: stats.rejectedProblems, icon: FiXCircle, color: 'text-red-700 bg-red-50 border-red-200' },
    { label: 'Citizens', value: stats.citizens, icon: FiUsers, color: 'text-blue-700 bg-blue-50 border-blue-200' },
    { label: 'Students', value: stats.students, icon: FiBook, color: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
    { label: 'Industry Users', value: stats.industries, icon: FiBriefcase, color: 'text-slate-700 bg-slate-100 border-slate-200' },
    { label: 'Students Working', value: stats.studentsWorking, icon: FiActivity, color: 'text-blue-700 bg-blue-50 border-blue-200' },
    { label: 'Completed', value: stats.completedWorks, icon: FiAward, color: 'text-green-700 bg-green-50 border-green-200' },
    { label: 'Projects', value: stats.projects, icon: FiFolder, color: 'text-purple-700 bg-purple-50 border-purple-200' },
    { label: 'Suggestions', value: stats.suggestions, icon: FiMessageSquare, color: 'text-teal-700 bg-teal-50 border-teal-200' },
  ];

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle="Platform counts overview across problems, users, student work, projects, and suggestions."
    >
      {/* Count Cards (Counts only, no percentages) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
        {countCards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500">{label}</span>
              <span className={`p-2 rounded-xl border ${color}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Pending Problems Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Pending Verification Queue</h2>
            <p className="text-xs text-slate-500">Problems waiting for admin approval or rejection</p>
          </div>
          <Link
            to="/admin/verify"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
          >
            Go to Verify Problems
          </Link>
        </div>

        {recentPending.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No pending problems waiting for verification.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Problem</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Submitted By</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentPending.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{p.title}</td>
                    <td className="py-3 px-4 text-slate-600">{p.category}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {getDisplayUserName(usersMap[p.citizenId], 'Citizen')}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(p.createdAt)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
