import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter } from 'react-icons/fi';
import { PROBLEM_CATEGORIES, PROBLEM_STATUS } from '../data/constants';
import { DATA_UPDATED_EVENT, getProblemCounts, getProblems, getWorks } from '../utils/storage';
import ProblemCard from '../components/ProblemCard';
import EmptyState from '../components/EmptyState';

export default function PublicProblems() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(
    PROBLEM_CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [problems, setProblems] = useState([]);
  const [works, setWorks] = useState([]);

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

  const handleCategoryChange = (val) => {
    setCategory(val);
    if (val === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', val);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.areaName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [problems, category, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Approved Civic Problems</h1>
        <p className="mt-1 text-sm text-slate-600">
          Public directory of verified area-level problems open for student solutions and industry
          guidance.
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
            placeholder="Search by title, area, or description..."
            aria-label="Search problems"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <div className="sm:w-64 relative">
          <FiFilter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="All">All Categories</option>
            {PROBLEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No problems yet"
          description="No approved civic problems match your current search or category filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((problem) => {
            const counts = getProblemCounts(problem.id, works);
            return (
              <ProblemCard
                key={problem.id}
                problem={problem}
                workingCount={counts.working}
                completedCount={counts.completed}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
