import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiFilter, FiMessageSquare, FiBriefcase, FiStar } from 'react-icons/fi';
import { PROBLEM_CATEGORIES, PROBLEM_STATUS } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  getDisplayUserName,
  getIndustryRatingSummary,
  getIndustryReviews,
  getProblemCounts,
  getProblems,
  getUsers,
  getWorks,
} from '../../utils/storage';
import { formatDate } from '../../utils/validators';
import ProblemCard from '../../components/ProblemCard';
import EmptyState from '../../components/EmptyState';

export default function IndustryBrowseProblems() {
  const { user } = useAuth();
  const [problems, setProblems] = useState([]);
  const [works, setWorks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const loadData = () => {
    setProblems(getProblems().filter((p) => p.status === PROBLEM_STATUS.APPROVED));
    setWorks(getWorks());
    setReviews(getIndustryReviews());
    const uMap = {};
    for (const u of getUsers()) uMap[u.id] = u;
    setUsersMap(uMap);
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

  const myFields = useMemo(() => user?.industryFields || [], [user?.industryFields]);

  const myReviews = useMemo(() => {
    if (!user) return [];
    return reviews
      .filter((r) => r.industryId === user.id)
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  }, [reviews, user?.id]);

  const ratingSummary = useMemo(() => {
    if (!user) return { average: 0, count: 0 };
    return getIndustryRatingSummary(user.id, reviews);
  }, [reviews, user?.id]);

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

    // Problems matching industry's fields appear first
    return [...filtered].sort((a, b) => {
      const aMatch = myFields.includes(a.category) ? 1 : 0;
      const bMatch = myFields.includes(b.category) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [problems, category, search, myFields]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Company Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <FiBriefcase className="w-5 h-5 text-[#2563EB]" />
            <span>{user?.companyName || user?.name}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {myFields.map((field) => (
              <span
                key={field}
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-[#16A34A] border border-green-200"
              >
                {field}
              </span>
            ))}
          </div>
        </div>
        <Link
          to="/industry/suggestions"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
        >
          <FiMessageSquare className="w-4 h-4" />
          Add Suggestion
        </Link>
      </div>

      {/* Ratings & Reviews */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Student Ratings &amp; Reviews</h2>
            <p className="text-xs text-slate-500">
              Feedback from students who collaborated with your organization
            </p>
          </div>
          {ratingSummary.count === 0 ? (
            <span className="text-sm font-medium text-slate-500">No reviews yet</span>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200">
              <FiStar className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-lg font-extrabold text-slate-900">
                {ratingSummary.average.toFixed(1)}
              </span>
              <span className="text-xs text-slate-600">
                ({ratingSummary.count} {ratingSummary.count === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          )}
        </div>

        {myReviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            {myReviews.map((rev) => {
              const student = usersMap[rev.studentId];
              return (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {getDisplayUserName(student, 'Student')}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDate(rev.updatedAt || rev.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FiStar
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-xs font-semibold text-slate-700">
                      {rev.rating}/5
                    </span>
                  </div>
                  {rev.reviewText && (
                    <p className="text-xs text-slate-700 leading-relaxed">{rev.reviewText}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Browse Approved Problems
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Problems matching your industry fields appear first with a &ldquo;Your field&rdquo; badge.
          Other approved problems are also open for suggestions.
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
          description="No approved problems match your current search or filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedAndFiltered.map((problem) => {
            const counts = getProblemCounts(problem.id, works);
            const isFieldMatch = myFields.includes(problem.category);

            return (
              <ProblemCard
                key={problem.id}
                problem={problem}
                workingCount={counts.working}
                completedCount={counts.completed}
                badgeText={isFieldMatch ? 'Your field' : null}
                footerAction={
                  <Link
                    to={`/industry/suggestions?problemId=${problem.id}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700 transition-colors"
                  >
                    <FiMessageSquare className="w-3.5 h-3.5" />
                    Add Suggestion
                  </Link>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
