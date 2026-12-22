import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlusCircle } from 'react-icons/fi';
import { api } from '../../utils/api';
import ProblemCard from '../../components/ProblemCard';
import EmptyState from '../../components/EmptyState';

export default function MyProblems() {
  const [myProblems, setMyProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await api.listMyProblems();
        if (active) setMyProblems(list || []);
      } catch (err) {
        if (active) setError(err.message || 'Could not load your problems');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Reported Problems</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track verification status and student progress on problems you reported.
          </p>
        </div>
        <Link
          to="/citizen/submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 shadow-xs"
        >
          <FiPlusCircle className="w-4 h-4" />
          Submit Problem
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-sm text-slate-500">Loading your problems...</div>
      ) : myProblems.length === 0 ? (
        <EmptyState
          title="No problems reported yet"
          description="Have you spotted a road, drainage, waste, or public facility problem in your neighborhood?"
          action={
            <Link
              to="/citizen/submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700"
            >
              Report Your First Problem
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myProblems.map((problem) => (
            <ProblemCard
              key={problem.id}
              problem={problem}
              showStatus
              workingCount={problem.status === 'Approved' ? problem.workingCount ?? 0 : 0}
              completedCount={problem.status === 'Approved' ? problem.completedCount ?? 0 : 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
