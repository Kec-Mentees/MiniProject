import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlusCircle } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { DATA_UPDATED_EVENT, getProblemCounts, getProblems, getWorks } from '../../utils/storage';
import ProblemCard from '../../components/ProblemCard';
import EmptyState from '../../components/EmptyState';

export default function MyProblems() {
  const { user } = useAuth();
  const [myProblems, setMyProblems] = useState([]);
  const [works, setWorks] = useState([]);

  const loadData = () => {
    if (!user) return;
    setMyProblems(getProblems().filter((p) => p.citizenId === user.id));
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
  }, [user?.id]);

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

      {myProblems.length === 0 ? (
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
          {myProblems.map((problem) => {
            const counts =
              problem.status === 'Approved'
                ? getProblemCounts(problem.id, works)
                : { working: 0, completed: 0 };
            return (
              <ProblemCard
                key={problem.id}
                problem={problem}
                showStatus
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
