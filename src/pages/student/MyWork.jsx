import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMessageCircle, FiUpload, FiExternalLink, FiCalendar } from 'react-icons/fi';
import { WORK_STATUS } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  getChats,
  getProblems,
  getProjects,
  getWorks,
} from '../../utils/storage';
import { formatDate } from '../../utils/validators';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../components/Toast';

export default function MyWork() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(WORK_STATUS.IN_PROGRESS);
  const [works, setWorks] = useState([]);
  const [problemsMap, setProblemsMap] = useState({});
  const [projects, setProjects] = useState([]);
  const [chats, setChats] = useState([]);

  const loadData = () => {
    if (!user) return;
    setWorks(getWorks().filter((w) => w.studentId === user.id));
    const pMap = {};
    for (const p of getProblems()) pMap[p.id] = p;
    setProblemsMap(pMap);
    setProjects(getProjects().filter((proj) => proj.studentId === user.id));
    setChats(getChats().filter((c) => c.studentId === user.id));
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

  const filteredWorks = useMemo(() => {
    return works.filter((w) => w.status === activeTab);
  }, [works, activeTab]);

  const handleStatusChange = (work, newStatus) => {
    if (work.status === WORK_STATUS.COMPLETED) return;
    if (newStatus === WORK_STATUS.COMPLETED) {
      showToast('Upload your project to mark this problem as Completed', 'info');
      navigate(`/student/upload-project?problemId=${work.problemId}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Work</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage problems you are solving. Completing a problem requires uploading a solution
            project.
          </p>
        </div>
        <Link
          to="/student/browse"
          className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
        >
          Browse More Problems
        </Link>
      </div>

      {/* Tabs: In Progress, Completed */}
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        {[WORK_STATUS.IN_PROGRESS, WORK_STATUS.COMPLETED].map((tab) => {
          const count = works.filter((w) => w.status === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === tab
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {filteredWorks.length === 0 ? (
        <EmptyState
          title={`No ${activeTab.toLowerCase()} work yet`}
          description={
            activeTab === WORK_STATUS.IN_PROGRESS
              ? 'Browse approved civic problems and click "Interested" to start working on one.'
              : 'Upload a project for one of your In Progress problems to mark it Completed.'
          }
          action={
            activeTab === WORK_STATUS.IN_PROGRESS && (
              <Link
                to="/student/browse"
                className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
              >
                Browse Problems
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredWorks.map((work) => {
            const problem = problemsMap[work.problemId];
            const problemChats = chats.filter((c) => c.problemId === work.problemId);
            const project = projects.find((pr) => pr.problemId === work.problemId);

            return (
              <div
                key={work.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
                      {problem?.category || 'Civic Problem'}
                    </span>
                    <StatusBadge status={work.status} />
                  </div>

                  <Link
                    to={`/problems/${work.problemId}`}
                    className="block text-lg font-bold text-slate-900 hover:text-[#2563EB]"
                  >
                    {problem?.title || 'Problem'}
                  </Link>

                  <div className="text-xs text-slate-500 flex flex-wrap gap-3">
                    <span className="inline-flex items-center gap-1">
                      <FiCalendar className="w-3.5 h-3.5" />
                      Started {formatDate(work.startedAt)}
                    </span>
                    {work.completedAt && (
                      <span className="inline-flex items-center gap-1 text-[#16A34A] font-medium">
                        Completed {formatDate(work.completedAt)}
                      </span>
                    )}
                  </div>

                  {project && (
                    <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-900">
                      <strong>Uploaded Project:</strong> {project.title}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  {/* Status dropdown (cannot revert from Completed) */}
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`status-${work.id}`}
                      className="text-xs font-semibold text-slate-600"
                    >
                      Status:
                    </label>
                    <select
                      id={`status-${work.id}`}
                      value={work.status}
                      disabled={work.status === WORK_STATUS.COMPLETED}
                      onChange={(e) => handleStatusChange(work, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium bg-white disabled:bg-slate-100 disabled:text-slate-500"
                    >
                      <option value={WORK_STATUS.IN_PROGRESS}>In Progress</option>
                      <option value={WORK_STATUS.COMPLETED}>Completed (Upload Project)</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {work.status === WORK_STATUS.IN_PROGRESS && (
                      <Link
                        to={`/student/upload-project?problemId=${work.problemId}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#16A34A] text-white hover:bg-green-700"
                      >
                        <FiUpload className="w-3.5 h-3.5" />
                        Upload Project
                      </Link>
                    )}

                    {problemChats.length > 0 ? (
                      <Link
                        to={`/student/chats?chatId=${problemChats[0].id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
                      >
                        <FiMessageCircle className="w-3.5 h-3.5" />
                        Open Chat
                      </Link>
                    ) : (
                      <Link
                        to={`/problems/${work.problemId}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
                      >
                        <FiExternalLink className="w-3.5 h-3.5" />
                        Industries &amp; Details
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
