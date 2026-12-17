import { Link } from 'react-router-dom';
import {
  FiAlertCircle,
  FiCheckSquare,
  FiTool,
  FiDroplet,
  FiTrash2,
  FiShield,
  FiSun,
  FiNavigation,
  FiHome,
  FiArrowRight,
  FiBookOpen,
  FiRotateCcw,
} from 'react-icons/fi';
import { CATEGORY_DETAILS, PROBLEM_CATEGORIES, ROLES } from '../data/constants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

const CATEGORY_ICONS = {
  'Road & Infrastructure': FiTool,
  'Water & Drainage': FiDroplet,
  'Waste Management': FiTrash2,
  'Public Safety': FiShield,
  Environment: FiSun,
  'Public Transport': FiNavigation,
  'Public Facilities': FiHome,
};

export default function Home() {
  const { user, handleResetDemo } = useAuth();
  const { showToast } = useToast();

  const reportTarget =
    user?.role === ROLES.CITIZEN ? '/citizen/submit' : user ? '/problems' : '/signup';

  const onResetClick = () => {
    const res = handleResetDemo();
    if (res.ok) {
      showToast('Demo data has been reset to defaults', 'success');
    } else {
      showToast(res.error || 'Failed to reset demo data', 'error');
    }
  };

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-green-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#2563EB] border border-blue-200 mb-5">
              Community • Students • Industry
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Solve Local Civic Problems{' '}
              <span className="text-[#2563EB]">Together</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              CivicSolve connects citizens who spot area-level civic problems with engineering
              students building real-world solutions and industry experts guiding implementation.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={reportTarget}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 shadow-sm transition-colors"
              >
                Report a Problem
                <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/problems"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 shadow-xs transition-colors"
              >
                View Problems
              </Link>
              <Link
                to="/guidelines"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold text-[#16A34A] hover:bg-green-50 transition-colors"
              >
                <FiBookOpen className="w-4 h-4" />
                What to Report?
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Steps */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How CivicSolve Works</h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Three transparent steps from reporting an issue to building a working civic solution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#2563EB] flex items-center justify-center mb-4">
              <FiAlertCircle className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Step 1</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Report</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Citizens submit area-level civic problems with a clear description, photo evidence,
              affected people count, and an exact map pin inside India.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
              <FiCheckSquare className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Step 2</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Verify</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Admins review every submission for accuracy, relevance, and area-level impact before
              approving it for public visibility.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-green-100 text-[#16A34A] flex items-center justify-center mb-4">
              <FiTool className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">Step 3</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Solve</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Students pick up approved problems matched to their department, collaborate with
              relevant industries in chat, and upload completed projects.
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Problem Categories</h2>
            <p className="mt-1 text-sm sm:text-base text-slate-600">
              Explore approved civic problems across all seven supported areas.
            </p>
          </div>
          <Link
            to="/guidelines"
            className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
          >
            Read &ldquo;What to Report?&rdquo; Guidelines
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROBLEM_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category] || FiTool;
            const info = CATEGORY_DETAILS[category];
            return (
              <Link
                key={category}
                to={`/problems?category=${encodeURIComponent(category)}`}
                className="group bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white transition-colors flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-[#2563EB]">
                  {category}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{info?.shortDesc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Demo Data Reset Utility */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div>
            <h3 className="text-base font-bold text-slate-900">Testing CivicSolve Demo?</h3>
            <p className="text-sm text-slate-600 mt-0.5">
              All changes are saved locally in your browser. You can restore the initial 10 sample
              problems, users, suggestions, projects, and chats anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          >
            <FiRotateCcw className="w-4 h-4" />
            Reset demo data
          </button>
        </div>
      </section>
    </div>
  );
}
