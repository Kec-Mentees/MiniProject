import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiCalendar, FiExternalLink, FiMessageSquare } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { DATA_UPDATED_EVENT, getProblems, getSuggestions } from '../../utils/storage';
import { formatDate } from '../../utils/validators';
import EmptyState from '../../components/EmptyState';

export default function MySuggestions() {
  const { user } = useAuth();
  const [mySuggestions, setMySuggestions] = useState([]);
  const [problemsMap, setProblemsMap] = useState({});

  const loadData = () => {
    if (!user) return;
    setMySuggestions(
      getSuggestions()
        .filter((s) => s.industryId === user.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    );
    const map = {};
    for (const p of getProblems()) map[p.id] = p;
    setProblemsMap(map);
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
  }, [user?.id]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Company & Fields Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <FiBriefcase className="w-5 h-5 text-[#2563EB]" />
            <span>{user?.companyName || user?.name}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(user?.industryFields || []).map((field) => (
              <span
                key={field}
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200"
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

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Suggestions</h1>
        <p className="mt-1 text-sm text-slate-600">
          All technical suggestions shared by your organization on approved civic problems.
        </p>
      </div>

      {mySuggestions.length === 0 ? (
        <EmptyState
          icon={FiMessageSquare}
          title="No suggestions posted yet"
          description="Browse approved civic problems and share your expertise with student solvers."
          action={
            <Link
              to="/industry/suggestions"
              className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
            >
              Write First Suggestion
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {mySuggestions.map((sug) => {
            const problem = problemsMap[sug.problemId];
            return (
              <div
                key={sug.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
                      {problem?.category || 'Civic Problem'}
                    </span>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      {problem?.title || 'Problem'}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <FiCalendar className="w-3.5 h-3.5" />
                    {formatDate(sug.createdAt)}
                  </span>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  {sug.text}
                </p>

                {problem && (
                  <div className="flex justify-end">
                    <Link
                      to={`/problems/${problem.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      View Problem Details
                      <FiExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
