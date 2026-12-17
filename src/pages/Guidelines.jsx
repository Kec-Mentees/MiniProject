import { Link } from 'react-router-dom';
import { FiCheckCircle, FiXCircle, FiArrowRight, FiInfo } from 'react-icons/fi';
import { CATEGORY_DETAILS, PROBLEM_CATEGORIES, ROLES } from '../data/constants';
import { useAuth } from '../context/AuthContext';

export default function Guidelines() {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#2563EB] mb-3">
          <FiInfo className="w-3.5 h-3.5" />
          Citizen Guidelines
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900">What to Report?</h1>
        <p className="mt-2 text-slate-600 text-base">
          CivicSolve focuses on area-level public problems that affect communities and neighborhoods.
          Admins verify every submission against these standards before publishing.
        </p>
      </div>

      {/* Good vs Bad Examples */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#16A34A] font-bold text-lg mb-3">
            <FiCheckCircle className="w-6 h-6" />
            Good Example (Area-Level Problem)
          </div>
          <blockquote className="bg-white border border-green-200 rounded-xl p-4 text-sm text-slate-800 font-medium shadow-xs">
            &ldquo;Ward 5: 200+ families mix wet and dry waste and there is no segregation system; a low-cost segregation or compost solution is needed&rdquo;
          </blockquote>
          <ul className="mt-4 space-y-2 text-sm text-green-900">
            <li>• Affects a public neighborhood, street, or shared community facility (min 10 people)</li>
            <li>• Includes specific location, area name, and accurate map pin inside India</li>
            <li>• Clear, genuine photo matching the described civic problem</li>
            <li>• Detailed explanation (50–500 words, at least 20 distinct words)</li>
          </ul>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-red-700 font-bold text-lg mb-3">
            <FiXCircle className="w-6 h-6" />
            Bad Example (Not Accepted)
          </div>
          <blockquote className="bg-white border border-red-200 rounded-xl p-4 text-sm text-slate-800 font-medium shadow-xs">
            &ldquo;No light in my house&rdquo;
          </blockquote>
          <ul className="mt-4 space-y-2 text-sm text-red-900">
            <li>• Personal or private indoor household issues are rejected</li>
            <li>• Duplicate submissions for an already active identical problem</li>
            <li>• Vague, repetitive text or unrelated/stock photos</li>
            <li>• Incorrect map pin outside the affected area or outside India</li>
          </ul>
        </div>
      </div>

      {/* Category Reference */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Supported Problem Categories</h2>
        <div className="divide-y divide-slate-100">
          {PROBLEM_CATEGORIES.map((category) => {
            const detail = CATEGORY_DETAILS[category];
            return (
              <div key={category} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-base font-bold text-slate-900">{category}</h3>
                <p className="text-sm text-slate-600 mt-0.5">{detail?.shortDesc}</p>
                <p className="text-xs text-slate-500 mt-1.5">
                  <span className="font-semibold text-slate-700">Example:</span> {detail?.example}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to={user?.role === ROLES.CITIZEN ? '/citizen/submit' : '/problems'}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700"
        >
          {user?.role === ROLES.CITIZEN ? 'Submit a Problem Now' : 'Browse Approved Problems'}
          <FiArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
