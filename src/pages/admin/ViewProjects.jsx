import { useEffect, useMemo, useState } from 'react';
import { FiExternalLink, FiFileText, FiUser, FiCalendar } from 'react-icons/fi';
import {
  DATA_UPDATED_EVENT,
  getDisplayUserName,
  getProblems,
  getProjects,
  getUsers,
} from '../../utils/storage';
import { formatDate } from '../../utils/validators';
import AdminLayout from './AdminLayout';
import EmptyState from '../../components/EmptyState';

export default function ViewProjects() {
  const [projects, setProjects] = useState([]);
  const [problemsMap, setProblemsMap] = useState({});
  const [usersMap, setUsersMap] = useState({});

  const loadData = () => {
    setProjects(getProjects());
    const pMap = {};
    for (const p of getProblems()) pMap[p.id] = p;
    setProblemsMap(pMap);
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

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [projects]);

  return (
    <AdminLayout
      title="Submitted Student Projects"
      subtitle="View-only archive of completed student solution projects. Visible to Admin only."
    >
      {sortedProjects.length === 0 ? (
        <EmptyState
          title="No projects uploaded yet"
          description="Projects submitted by students upon completing civic problems will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sortedProjects.map((proj) => {
            const student = usersMap[proj.studentId];
            const problem = problemsMap[proj.problemId];
            const isFileExternalUrl =
              typeof proj.fileUrl === 'string' && proj.fileUrl.startsWith('https://');

            return (
              <div
                key={proj.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-50 text-[#16A34A] border border-green-200">
                      {problem?.category || 'Civic Solution'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <FiCalendar className="w-3.5 h-3.5" />
                      {formatDate(proj.createdAt)}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">{proj.title}</h2>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="inline-flex items-center gap-1.5">
                      <FiUser className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>
                        <strong>{getDisplayUserName(student, 'Student')}</strong>
                        {!student?.removed && student?.department ? ` (${student.department} Dept)` : ''}
                      </span>
                    </p>
                    <p className="text-slate-500">
                      Problem: <strong className="text-slate-700">{problem?.title || '—'}</strong>
                    </p>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    {proj.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs font-semibold">
                  {proj.fileUrl &&
                    (isFileExternalUrl ? (
                      <a
                        href={proj.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-[#2563EB] border border-blue-200 hover:bg-blue-100"
                      >
                        <FiFileText className="w-3.5 h-3.5" />
                        Download Project File
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                        <FiFileText className="w-3.5 h-3.5 text-[#2563EB]" />
                        File: {proj.fileUrl}
                      </span>
                    ))}

                  {proj.link && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-[#16A34A] border border-green-200 hover:bg-green-100"
                    >
                      <FiExternalLink className="w-3.5 h-3.5" />
                      Project Link
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}
