import { useEffect, useMemo, useState } from 'react';
import { FiSearch, FiFilter, FiCheckCircle } from 'react-icons/fi';
import {
  DEPARTMENT_CATEGORIES,
  PROBLEM_CATEGORIES,
  PROBLEM_STATUS,
  WORK_STATUS,
} from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  generateId,
  getProblemCounts,
  getProblems,
  getWorks,
  saveWorks,
} from '../../utils/storage';
import ProblemCard from '../../components/ProblemCard';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

export default function StudentBrowseProblems() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [problems, setProblems] = useState([]);
  const [works, setWorks] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [confirmProblem, setConfirmProblem] = useState(null);

  const loadData = () => {
    setProblems(getProblems().filter((p) => p.status === PROBLEM_STATUS.APPROVED));
    setWorks(getWorks());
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

  const deptCategories = useMemo(() => {
    return DEPARTMENT_CATEGORIES[user?.department] || [];
  }, [user?.department]);

  const sortedAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = problems.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.areaName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    // Problems matching the student's department appear first
    return [...filtered].sort((a, b) => {
      const aMatch = deptCategories.includes(a.category) ? 1 : 0;
      const bMatch = deptCategories.includes(b.category) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [problems, category, search, deptCategories]);

  const handleConfirmInterested = () => {
    if (!confirmProblem || !user) return;
    try {
      const latestWorks = getWorks();
      const exists = latestWorks.some(
        (w) => w.problemId === confirmProblem.id && w.studentId === user.id
      );
      if (!exists) {
        saveWorks([
          ...latestWorks,
          {
            id: generateId('wrk'),
            problemId: confirmProblem.id,
            studentId: user.id,
            status: WORK_STATUS.IN_PROGRESS,
            startedAt: new Date().toISOString(),
          },
        ]);
        showToast('Started working on this problem! View it in My Work.', 'success');
      }
      setConfirmProblem(null);
    } catch (err) {
      showToast(err.message || 'Could not start work', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Browse Approved Problems
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Problems matching your <strong>{user?.department}</strong> department appear first
          {deptCategories.length > 0 ? ` (${deptCategories.join(', ')})` : ''}.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search approved problems..."
            aria-label="Search approved problems"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <div className="sm:w-64 relative">
          <FiFilter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="All">All Categories</option>
            {PROBLEM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {sortedAndFiltered.length === 0 ? (
        <EmptyState
          title="No problems yet"
          description="No approved problems match your search or category filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedAndFiltered.map((problem) => {
            const counts = getProblemCounts(problem.id, works);
            const myWork = works.find(
              (w) => w.problemId === problem.id && w.studentId === user?.id
            );
            const isDeptMatch = deptCategories.includes(problem.category);

            return (
              <ProblemCard
                key={problem.id}
                problem={problem}
                workingCount={counts.working}
                completedCount={counts.completed}
                badgeText={isDeptMatch ? `${user?.department} Match` : null}
                footerAction={
                  myWork ? (
                    <button
                      type="button"
                      disabled
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 cursor-default"
                    >
                      <FiCheckCircle className="w-4 h-4 text-[#16A34A]" />
                      {myWork.status === WORK_STATUS.COMPLETED ? 'Completed' : 'Already working'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmProblem(problem)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#16A34A] text-white hover:bg-green-700 transition-colors"
                    >
                      <FiCheckCircle className="w-4 h-4" />
                      Interested
                    </button>
                  )
                }
              />
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmProblem)}
        title="Start working on this problem?"
        message={`Confirm that you want to start working on "${confirmProblem?.title}". Your status will be set to In Progress.`}
        confirmLabel="Yes, Start Working"
        variant="success"
        onConfirm={handleConfirmInterested}
        onCancel={() => setConfirmProblem(null)}
      />
    </div>
  );
}
