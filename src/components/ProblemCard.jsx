import { Link } from 'react-router-dom';
import { FiMapPin, FiCalendar, FiUsers, FiCheckCircle, FiTag } from 'react-icons/fi';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/validators';

export default function ProblemCard({
  problem,
  workingCount = 0,
  completedCount = 0,
  showStatus = false,
  badgeText = null,
  footerAction = null,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <Link to={`/problems/${problem.id}`} className="block relative aspect-[16/10] bg-slate-100 overflow-hidden">
        <img
          src={problem.photoUrl}
          alt={problem.title}
          className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-800 shadow-xs border border-slate-200">
            <FiTag className="w-3 h-3 text-[#2563EB]" />
            {problem.category}
          </span>
          {badgeText && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#16A34A] text-white shadow-xs">
              {badgeText}
            </span>
          )}
        </div>
        {showStatus && (
          <div className="absolute top-3 right-3">
            <StatusBadge status={problem.status} />
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <Link to={`/problems/${problem.id}`} className="group">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#2563EB] transition-colors line-clamp-2">
            {problem.title}
          </h3>
        </Link>

        <div className="mt-2.5 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <FiMapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{problem.areaName}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FiCalendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Reported {formatDate(problem.createdAt)}</span>
          </div>
        </div>

        {showStatus && problem.status === 'Rejected' && problem.rejectReason && (
          <div className="mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            <span className="font-semibold">Reject reason:</span> {problem.rejectReason}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
          <span className="inline-flex items-center gap-1 text-[#2563EB]">
            <FiUsers className="w-3.5 h-3.5" />
            {workingCount} {workingCount === 1 ? 'student' : 'students'} working
          </span>
          <span className="inline-flex items-center gap-1 text-[#16A34A]">
            <FiCheckCircle className="w-3.5 h-3.5" />
            {completedCount} completed
          </span>
        </div>

        {footerAction && <div className="mt-3 pt-3 border-t border-slate-100">{footerAction}</div>}
      </div>
    </div>
  );
}
