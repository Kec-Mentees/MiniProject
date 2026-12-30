import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FiActivity,
  FiArrowRight,
  FiBriefcase,
  FiCamera,
  FiCheck,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiDroplet,
  FiFileText,
  FiFlag,
  FiHeart,
  FiMapPin,
  FiMessageSquare,
  FiShield,
  FiStar,
  FiTool,
  FiTrash2,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import { PROBLEM_CATEGORIES, ROLES, ROLE_LABELS, REJECT_REASONS } from '../data/constants';
import { useToast } from '../components/Toast';

const INITIAL_PROBLEMS = [
  {
    id: 'demo-1',
    title: 'Recurring potholes near the community market',
    category: 'Road & Infrastructure',
    description:
      'Several deep potholes have returned after recent rain along the market approach road. Pedestrians and two-wheelers are moving into traffic to avoid them, and nearby shopkeepers report frequent near-misses.',
    areaName: 'Market Road, Lakshmi Nagar',
    lat: 13.0827,
    lng: 80.2707,
    peopleAffected: 640,
    status: 'Approved',
    reporterName: 'Arun Kumar',
    reporterId: 'community',
    createdAt: '12 Dec 2026',
    photoName: 'market-road-condition.jpg',
  },
  {
    id: 'demo-2',
    title: 'Storm drain overflows after evening showers',
    category: 'Water & Drainage',
    description:
      'The open drain beside the bus stop backs up during short, heavy showers. Standing water blocks the footpath for several hours and makes it difficult for older residents to cross safely.',
    areaName: 'East Bus Stop, Greenfield',
    lat: 12.9716,
    lng: 77.5946,
    peopleAffected: 380,
    status: 'Pending',
    reporterName: 'Demo Citizen',
    reporterId: 'demo-citizen',
    createdAt: '18 Dec 2026',
    photoName: 'bus-stop-drain.png',
  },
  {
    id: 'demo-3',
    title: 'Waste collection point needs a safer layout',
    category: 'Waste Management',
    description:
      'The shared collection point is difficult to access for sanitation workers and nearby residents. A better layout and clearer wet/dry separation could reduce overflow on collection days.',
    areaName: 'Ward 6 Community Park',
    lat: 11.0168,
    lng: 76.9558,
    peopleAffected: 510,
    status: 'Approved',
    reporterName: 'Mira Joseph',
    reporterId: 'community',
    createdAt: '09 Dec 2026',
    photoName: 'collection-point.jpg',
  },
  {
    id: 'demo-4',
    title: 'Street lights out along the school walking route',
    category: 'Public Safety',
    description:
      'Three lights have been out for several weeks on the path from the school gate to the main junction. Families have asked for the lights to be restored before the winter evening schedule.',
    areaName: 'School Lane, River View',
    lat: 17.385,
    lng: 78.4867,
    peopleAffected: 290,
    status: 'Approved',
    reporterName: 'Nisha Rao',
    reporterId: 'community',
    createdAt: '05 Dec 2026',
    photoName: 'school-lane-lights.jpg',
  },
  {
    id: 'demo-5',
    title: 'Bus stop has no shade or route information',
    category: 'Public Transport',
    description:
      'People waiting at the library stop have no shelter from sun or rain, and route information is not posted. A low-cost shelter with a clear route panel would help daily riders.',
    areaName: 'Central Library Junction',
    lat: 19.076,
    lng: 72.8777,
    peopleAffected: 720,
    status: 'Approved',
    reporterName: 'Farah Khan',
    reporterId: 'community',
    createdAt: '02 Dec 2026',
    photoName: 'library-bus-stop.webp',
  },
];

const INITIAL_PROJECTS = [
  {
    id: 'project-demo-1',
    problemId: 'demo-1',
    problemTitle: 'Recurring potholes near the community market',
    title: 'Low-cost road condition mapping prototype',
    studentName: 'Demo Student',
    status: 'In Progress',
  },
];

const INITIAL_SUGGESTIONS = [
  {
    id: 'suggestion-demo-1',
    problemId: 'demo-2',
    problemTitle: 'Storm drain overflows after evening showers',
    industryName: 'ClearFlow Civic Systems',
    text: 'We can help assess a low-cost water-level alert and a removable debris screen for the drain entrance.',
    createdAt: '17 Dec 2026',
  },
];

const INITIAL_COLLABORATIONS = [
  {
    id: 'collab-demo-1',
    problemId: 'demo-1',
    problemTitle: 'Recurring potholes near the community market',
    studentName: 'Demo Student',
    industryName: 'Demo Industry Partner',
    status: 'Accepted',
  },
];

const INITIAL_REVIEWS = [
  {
    id: 'review-demo-1',
    industryName: 'RoadLab Solutions',
    studentName: 'Kavya M.',
    rating: 5,
    text: 'Clear feedback and practical material-testing guidance throughout the prototype.',
    date: '10 Dec 2026',
  },
  {
    id: 'review-demo-2',
    industryName: 'ClearFlow Civic Systems',
    studentName: 'Rohan S.',
    rating: 4,
    text: 'Helpful suggestions for making the sensor design easier to maintain.',
    date: '06 Dec 2026',
  },
];

const ROLE_TABS = {
  [ROLES.CITIZEN]: [
    { id: 'community', label: 'Community problems' },
    { id: 'reports', label: 'My reports' },
    { id: 'report', label: 'Report an issue' },
  ],
  [ROLES.ADMIN]: [
    { id: 'overview', label: 'Activity overview' },
    { id: 'review', label: 'Review queue' },
    { id: 'all', label: 'All reports' },
  ],
  [ROLES.STUDENT]: [
    { id: 'browse', label: 'Browse problems' },
    { id: 'work', label: 'My work' },
  ],
  [ROLES.INDUSTRY]: [
    { id: 'opportunities', label: 'Opportunities' },
    { id: 'partners', label: 'Suggestions & partners' },
  ],
};

const ROLE_INTROS = {
  [ROLES.CITIZEN]: 'Explore neighborhood reports or add a new issue for review.',
  [ROLES.ADMIN]: 'Review sample reports and see how moderation changes platform activity.',
  [ROLES.STUDENT]: 'Find approved civic challenges, express interest, and share a solution.',
  [ROLES.INDUSTRY]: 'Offer a practical suggestion and explore collaboration activity.',
};

const CATEGORY_ICONS = {
  'Road & Infrastructure': FiTool,
  'Water & Drainage': FiDroplet,
  'Waste Management': FiTrash2,
};

function StatusBadge({ status }) {
  const styles = {
    Pending: 'border-amber-200 bg-amber-50 text-amber-800',
    Approved: 'border-green-200 bg-green-50 text-green-800',
    Rejected: 'border-red-200 bg-red-50 text-red-800',
    'In Progress': 'border-blue-200 bg-blue-50 text-blue-800',
    Completed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    Accepted: 'border-green-200 bg-green-50 text-green-800',
    Offered: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status] || 'border-slate-200 bg-slate-50 text-slate-700'}`}>
      {status === 'Pending' && <FiClock aria-hidden="true" className="h-3 w-3" />}
      {status === 'Approved' && <FiCheckCircle aria-hidden="true" className="h-3 w-3" />}
      {status}
    </span>
  );
}

function DemoEmpty({ title, children }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
      <FiFileText aria-hidden="true" className="mx-auto h-8 w-8 text-slate-400" />
      <h3 className="mt-3 text-base font-bold text-slate-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-600">{children}</p>
    </div>
  );
}

function Metric({ label, value, icon: Icon, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    amber: 'bg-amber-50 text-amber-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold text-slate-900">{value}</p>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">{eyebrow}</p>}
        <h2 className="mt-1 text-xl font-bold text-slate-900">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}

function ProblemCard({ problem, onDetails, detailsOpen, actions, showReporter = false }) {
  const Icon = CATEGORY_ICONS[problem.category] || FiFlag;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-200 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
        <StatusBadge status={problem.status} />
      </div>
      <p className="mt-4 text-xs font-semibold text-slate-500">{problem.category}</p>
      <h3 className="mt-1 text-base font-bold leading-6 text-slate-900">{problem.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{problem.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
        <span className="flex min-w-0 items-center gap-1.5">
          <FiMapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{problem.areaName}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <FiUsers aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          {problem.peopleAffected.toLocaleString()} affected
        </span>
      </div>
      {showReporter && (
        <p className="mt-2 text-xs text-slate-500">
          Reported by {problem.reporterName} · {problem.createdAt}
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <button
          type="button"
          onClick={() => onDetails(problem.id)}
          aria-expanded={detailsOpen}
          aria-controls={`demo-details-${problem.id}`}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-sm font-semibold text-[#2563EB] hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {detailsOpen ? 'Hide details' : 'View details'}
          <FiChevronRight aria-hidden="true" className={`h-4 w-4 transition-transform ${detailsOpen ? 'rotate-90' : ''}`} />
        </button>
        {actions}
      </div>
    </article>
  );
}

function ProblemDetails({ problem, onClose }) {
  if (!problem) return null;
  return (
    <section
      id={`demo-details-${problem.id}`}
      aria-labelledby="demo-problem-details-title"
      className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6"
      role="region"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Sample report details</p>
          <h3 id="demo-problem-details-title" className="mt-1 text-lg font-bold text-slate-900">{problem.title}</h3>
        </div>
        <button type="button" onClick={onClose} aria-label="Close problem details" className="rounded-lg p-2 text-slate-500 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          <FiX aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-700">{problem.description}</p>
      <dl className="mt-4 grid gap-3 border-t border-blue-100 pt-4 text-sm sm:grid-cols-3">
        <div><dt className="text-xs font-semibold text-slate-500">Area</dt><dd className="mt-1 font-medium text-slate-900">{problem.areaName}</dd></div>
        <div><dt className="text-xs font-semibold text-slate-500">Approximate location</dt><dd className="mt-1 font-medium text-slate-900">{problem.lat.toFixed(4)}, {problem.lng.toFixed(4)}</dd></div>
        <div><dt className="text-xs font-semibold text-slate-500">Photo attached</dt><dd className="mt-1 flex items-center gap-1.5 font-medium text-slate-900"><FiCamera aria-hidden="true" className="h-4 w-4 text-slate-400" />{problem.photoName || 'Sample photo evidence'}</dd></div>
      </dl>
      {problem.rejectReason && (
        <p className="mt-3 rounded-xl border border-red-100 bg-white px-3 py-2 text-sm text-red-800">
          Review note: {problem.rejectReason}
        </p>
      )}
    </section>
  );
}

function ProblemFilters({ search, setSearch, category, setCategory }) {
  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-[1fr_15rem]">
      <label className="sr-only" htmlFor="demo-search">Search sample reports</label>
      <input
        id="demo-search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search reports by title or area"
        className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      />
      <label className="sr-only" htmlFor="demo-category">Filter by category</label>
      <select
        id="demo-category"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="All">All categories</option>
        {PROBLEM_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
    </div>
  );
}

export default function Demo() {
  const { showToast } = useToast();
  const [role, setRole] = useState(ROLES.CITIZEN);
  const [tab, setTab] = useState('community');
  const [problems, setProblems] = useState(INITIAL_PROBLEMS);
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [suggestions, setSuggestions] = useState(INITIAL_SUGGESTIONS);
  const [collaborations, setCollaborations] = useState(INITIAL_COLLABORATIONS);
  const [interestedIds, setInterestedIds] = useState(['demo-1']);
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [reportError, setReportError] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [suggestionTarget, setSuggestionTarget] = useState('');
  const [projectTarget, setProjectTarget] = useState('');
  const photoUrls = useRef(new Set());

  useEffect(() => () => photoUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const changeRole = (nextRole) => {
    setRole(nextRole);
    setTab(ROLE_TABS[nextRole][0].id);
    setSelectedId('');
    setSearch('');
    setCategory('All');
    setSuggestionTarget('');
    setProjectTarget('');
  };

  const updateProblem = (problemId, update) => {
    setProblems((current) => current.map((problem) => (
      problem.id === problemId ? { ...problem, ...update } : problem
    )));
  };

  const visibleProblems = useMemo(() => problems.filter((problem) => {
    const matchesCategory = category === 'All' || problem.category === category;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query
      || problem.title.toLowerCase().includes(query)
      || problem.areaName.toLowerCase().includes(query)
      || problem.description.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  }), [problems, category, search]);

  const selectedProblem = problems.find((problem) => problem.id === selectedId);
  const approvedProblems = visibleProblems.filter((problem) => problem.status === 'Approved');
  const pendingProblems = problems.filter((problem) => problem.status === 'Pending');
  const myReports = problems.filter((problem) => problem.reporterId === 'demo-citizen');
  const mySuggestions = suggestions.filter((suggestion) => suggestion.industryName === 'Demo Industry Partner');
  const myCollaborations = collaborations.filter((collab) => collab.industryName === 'Demo Industry Partner');

  const notifySuccess = (message) => showToast(message, 'success');

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    setReportError('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setReportError('Choose a JPG, PNG, or WEBP photo.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setReportError('Photo must be 5 MB or less.');
      event.target.value = '';
      return;
    }
    const preview = URL.createObjectURL(file);
    photoUrls.current.add(preview);
    setPhotoPreview(preview);
  };

  const submitReport = (event) => {
    event.preventDefault();
    setReportError('');
    const form = event.currentTarget;
    const formData = new FormData(form);
    const lat = Number(formData.get('latitude'));
    const lng = Number(formData.get('longitude'));
    const photo = formData.get('photo');
    if (!photo || !photo.size) {
      setReportError('Attach a photo of the issue to continue.');
      return;
    }
    if (lat < 6.5 || lat > 37.6 || lng < 68.1 || lng > 97.4) {
      setReportError('Enter a location within the supported India map area.');
      return;
    }
    const newProblem = {
      id: `demo-${Date.now()}`,
      title: String(formData.get('title')).trim(),
      category: String(formData.get('category')),
      description: String(formData.get('description')).trim(),
      areaName: String(formData.get('area')).trim(),
      lat,
      lng,
      peopleAffected: Number(formData.get('peopleAffected')),
      status: 'Pending',
      reporterName: 'Demo Citizen',
      reporterId: 'demo-citizen',
      createdAt: 'Just now',
      photoName: photo.name,
      photoUrl: photoPreview,
    };
    setProblems((current) => [newProblem, ...current]);
    form.reset();
    setPhotoPreview('');
    setTab('reports');
    notifySuccess('Sample report submitted for administrator review.');
  };

  const toggleInterest = (problem) => {
    const alreadyInterested = interestedIds.includes(problem.id);
    setInterestedIds((current) => alreadyInterested
      ? current.filter((id) => id !== problem.id)
      : [...current, problem.id]);
    if (!alreadyInterested && !collaborations.some((collab) => collab.problemId === problem.id && collab.studentName === 'Demo Student')) {
      setProjects((current) => [...current, {
        id: `work-${problem.id}`,
        problemId: problem.id,
        problemTitle: problem.title,
        title: 'New civic challenge',
        studentName: 'Demo Student',
        status: 'In Progress',
      }]);
    }
    notifySuccess(alreadyInterested ? 'Interest removed from this sample problem.' : 'Interest recorded. This problem is now in My Work.');
  };

  const submitProject = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const problem = problems.find((item) => item.id === projectTarget);
    if (!problem) return;
    setProjects((current) => [{
      id: `project-${Date.now()}`,
      problemId: problem.id,
      problemTitle: problem.title,
      title: String(formData.get('projectTitle')).trim(),
      description: String(formData.get('projectDescription')).trim(),
      link: String(formData.get('solutionLink')).trim(),
      studentName: 'Demo Student',
      status: 'Submitted',
    }, ...current]);
    setProjectTarget('');
    notifySuccess('Your sample solution was submitted to My Work.');
  };

  const submitSuggestion = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const problem = problems.find((item) => item.id === suggestionTarget);
    if (!problem) return;
    setSuggestions((current) => [{
      id: `suggestion-${Date.now()}`,
      problemId: problem.id,
      problemTitle: problem.title,
      industryName: 'Demo Industry Partner',
      text: String(formData.get('suggestion')).trim(),
      createdAt: 'Just now',
    }, ...current]);
    setSuggestionTarget('');
    notifySuccess('Your sample suggestion was shared with the community.');
  };

  const offerCollaboration = (problem) => {
    const existing = collaborations.find((collab) => collab.problemId === problem.id && collab.industryName === 'Demo Industry Partner');
    if (existing) {
      setCollaborations((current) => current.filter((collab) => collab.id !== existing.id));
      showToast('Sample collaboration offer withdrawn.', 'info');
      return;
    }
    setCollaborations((current) => [{
      id: `collab-${Date.now()}`,
      problemId: problem.id,
      problemTitle: problem.title,
      studentName: interestedIds.includes(problem.id) ? 'Demo Student' : 'Student team',
      industryName: 'Demo Industry Partner',
      status: 'Offered',
    }, ...current]);
    notifySuccess('Collaboration offer added to the sample activity.');
  };

  const roleMetrics = {
    [ROLES.CITIZEN]: [
      { label: 'My sample reports', value: myReports.length, icon: FiFileText, tone: 'blue' },
      { label: 'Awaiting review', value: myReports.filter((item) => item.status === 'Pending').length, icon: FiClock, tone: 'amber' },
      { label: 'Community reports', value: problems.length, icon: FiUsers, tone: 'green' },
    ],
    [ROLES.ADMIN]: [
      { label: 'Awaiting review', value: pendingProblems.length, icon: FiClock, tone: 'amber' },
      { label: 'Approved reports', value: problems.filter((item) => item.status === 'Approved').length, icon: FiCheckCircle, tone: 'green' },
      { label: 'Work in progress', value: projects.length, icon: FiActivity, tone: 'blue' },
    ],
    [ROLES.STUDENT]: [
      { label: 'Approved challenges', value: problems.filter((item) => item.status === 'Approved').length, icon: FiFlag, tone: 'blue' },
      { label: 'Following', value: interestedIds.length, icon: FiHeart, tone: 'green' },
      { label: 'My solutions', value: projects.filter((item) => item.studentName === 'Demo Student').length, icon: FiFileText, tone: 'indigo' },
    ],
    [ROLES.INDUSTRY]: [
      { label: 'Open challenges', value: problems.filter((item) => item.status === 'Approved').length, icon: FiFlag, tone: 'blue' },
      { label: 'My suggestions', value: mySuggestions.length, icon: FiMessageSquare, tone: 'green' },
      { label: 'My offers', value: myCollaborations.length, icon: FiBriefcase, tone: 'indigo' },
    ],
  };

  const renderProblemGrid = (list, actionForProblem, showReporter = false) => (
    <>
      {selectedProblem && list.some((item) => item.id === selectedProblem.id) && (
        <ProblemDetails problem={selectedProblem} onClose={() => setSelectedId('')} />
      )}
      {list.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((problem) => (
            <ProblemCard
              key={problem.id}
              problem={problem}
              showReporter={showReporter}
              onDetails={(id) => setSelectedId((current) => current === id ? '' : id)}
              detailsOpen={selectedId === problem.id}
              actions={actionForProblem?.(problem)}
            />
          ))}
        </div>
      ) : (
        <DemoEmpty title="Nothing to show yet">
          Try another category, or switch to another demo role to explore a different workflow.
        </DemoEmpty>
      )}
    </>
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-blue-50 via-white to-green-50 px-5 py-7 sm:px-8 sm:py-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-bold text-[#2563EB]">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                INTERACTIVE DEMO · SAMPLE DATA ONLY
              </span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                See a civic idea move from report to solution
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Try the citizen, administrator, student, and industry workflows. Actions stay in this browser session; no account or backend connection is needed.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white bg-white/80 px-3 py-2 text-xs font-semibold text-slate-600 shadow-xs">
              <FiShield aria-hidden="true" className="h-4 w-4 text-green-600" />
              Safe to explore
            </div>
          </div>
          <div className="mt-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Choose a demo role</p>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="Choose demo role">
              {[
                { role: ROLES.CITIZEN, icon: FiUsers },
                { role: ROLES.ADMIN, icon: FiShield },
                { role: ROLES.STUDENT, icon: FiTool },
                { role: ROLES.INDUSTRY, icon: FiBriefcase },
              ].map(({ role: itemRole, icon: Icon }) => (
                <button
                  key={itemRole}
                  type="button"
                  aria-pressed={role === itemRole}
                  onClick={() => changeRole(itemRole)}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    role === itemRole
                      ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  {ROLE_LABELS[itemRole]}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">{ROLE_LABELS[role]} workspace</p>
            <p className="mt-1 text-sm text-slate-600">{ROLE_INTROS[role]}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
            <FiActivity aria-hidden="true" className="h-3.5 w-3.5" />
            Demo activity is not live community data
          </span>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-3" aria-label={`${ROLE_LABELS[role]} demo metrics`}>
        {roleMetrics[role].map((metric) => <Metric key={metric.label} {...metric} />)}
      </section>

      <nav className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs" aria-label={`${ROLE_LABELS[role]} demo navigation`}>
        <div className="flex min-w-max gap-1">
          {ROLE_TABS[role].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSelectedId('');
                setSearch('');
                setCategory('All');
              }}
              aria-current={tab === item.id ? 'page' : undefined}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                tab === item.id ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="mt-5 space-y-5">
        {role === ROLES.CITIZEN && tab === 'community' && (
          <>
            <SectionHeading eyebrow="Community directory" title="Approved neighborhood reports" description="Browse fictional, verified sample reports that students and local partners can help solve." />
            <ProblemFilters search={search} setSearch={setSearch} category={category} setCategory={setCategory} />
            {renderProblemGrid(approvedProblems, null, true)}
          </>
        )}

        {role === ROLES.CITIZEN && tab === 'reports' && (
          <>
            <SectionHeading eyebrow="Citizen workspace" title="My submitted reports" description="Track the review status of sample issues submitted by the demo citizen." />
            {renderProblemGrid(myReports, null, true)}
          </>
        )}

        {role === ROLES.CITIZEN && tab === 'report' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
            <SectionHeading eyebrow="Citizen action" title="Report a neighborhood issue" description="This sample report stays in memory and appears in the demo admin review queue." />
            <form onSubmit={submitReport} className="mt-5 space-y-5">
              {reportError && <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{reportError}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700">
                  Issue title
                  <input name="title" required minLength={8} maxLength={100} placeholder="What needs attention?" className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm font-normal outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Category
                  <select name="category" required defaultValue="" className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-normal outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="" disabled>Select a category</option>
                    {PROBLEM_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
                  Description
                  <textarea name="description" required minLength={30} maxLength={1500} rows={4} placeholder="Describe the issue, who it affects, and when it occurs." className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm font-normal outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
                  Area or landmark
                  <input name="area" required maxLength={150} placeholder="e.g. Community library junction" className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm font-normal outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Latitude
                  <input name="latitude" type="number" step="any" min="6.5" max="37.6" required placeholder="13.0827" className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm font-normal outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Longitude
                  <input name="longitude" type="number" step="any" min="68.1" max="97.4" required placeholder="80.2707" className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm font-normal outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  People affected
                  <input name="peopleAffected" type="number" min="10" max="1000000" required defaultValue="50" className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm font-normal outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <div>
                  <label htmlFor="demo-photo" className="block text-sm font-semibold text-slate-700">Photo evidence</label>
                  <input id="demo-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required onChange={handlePhoto} className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white text-sm text-slate-600 file:mr-3 file:h-10 file:border-0 file:bg-blue-50 file:px-3 file:text-sm file:font-semibold file:text-blue-700" />
                  <p className="mt-1 text-xs text-slate-500">JPG, PNG, or WEBP · up to 5 MB · preview stays on this page.</p>
                  {photoPreview && <img src={photoPreview} alt="Local preview of the selected issue photo" className="mt-3 h-28 w-40 rounded-xl border border-slate-200 object-cover" />}
                </div>
              </div>
              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button type="reset" onClick={() => { setPhotoPreview(''); setReportError(''); }} className="min-h-11 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Clear form</button>
                <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                  Submit sample report <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </form>
          </section>
        )}

        {role === ROLES.ADMIN && tab === 'overview' && (
          <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <SectionHeading eyebrow="Administrator workspace" title="Platform activity" description="A quick snapshot of the demo's moderation and solution activity." />
              <div className="mt-5 space-y-3">
                {[
                  { icon: FiFlag, title: `${problems.length} sample reports in the queue`, detail: `${pendingProblems.length} still need a moderation decision.` },
                  { icon: FiTool, title: `${projects.length} student work items`, detail: 'Student interest and solution submissions are shown as examples.' },
                  { icon: FiMessageSquare, title: `${suggestions.length} industry suggestions`, detail: 'Partners can share a practical next step on approved reports.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3 rounded-xl bg-slate-50 p-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2563EB]"><item.icon aria-hidden="true" className="h-4 w-4" /></span>
                    <div><p className="text-sm font-semibold text-slate-900">{item.title}</p><p className="mt-0.5 text-xs leading-5 text-slate-600">{item.detail}</p></div>
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <SectionHeading eyebrow="Next step" title="Review a report" description="Approve a report to make it available to student and industry demo workspaces." />
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-900"><FiClock aria-hidden="true" />{pendingProblems.length} pending sample reports</div>
                <p className="mt-2 text-sm leading-6 text-amber-900/80">Review the submitted description, issue category, impact estimate, and location before choosing a status.</p>
                <button type="button" onClick={() => setTab('review')} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800">Open review queue <FiArrowRight aria-hidden="true" className="h-4 w-4" /></button>
              </div>
            </section>
          </div>
        )}

        {role === ROLES.ADMIN && tab === 'review' && (
          <>
            <SectionHeading eyebrow="Moderation" title="Pending report review" description="Approve relevant area-level issues or reject a sample report with a reason." />
            {pendingProblems.length ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {pendingProblems.map((problem) => (
                  <div key={problem.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-500">{problem.category}</p><StatusBadge status={problem.status} /></div>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">{problem.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{problem.description}</p>
                    <p className="mt-3 text-xs text-slate-500">Submitted by {problem.reporterName} · {problem.areaName} · {problem.peopleAffected} people affected</p>
                    <button type="button" onClick={() => setSelectedId((current) => current === problem.id ? '' : problem.id)} aria-expanded={selectedId === problem.id} aria-controls={`demo-details-${problem.id}`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:underline">Review full report <FiChevronRight aria-hidden="true" className="h-4 w-4" /></button>
                    {selectedId === problem.id && <div className="mt-3"><ProblemDetails problem={problem} onClose={() => setSelectedId('')} /></div>}
                    <label className="mt-4 block text-xs font-semibold text-slate-600" htmlFor={`reject-reason-${problem.id}`}>Rejection reason (used if rejecting)</label>
                    <select id={`reject-reason-${problem.id}`} className="mt-1.5 min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                      {REJECT_REASONS.map((reason) => <option key={reason}>{reason}</option>)}
                    </select>
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                      <button type="button" onClick={() => { updateProblem(problem.id, { status: 'Approved', rejectReason: '' }); setSelectedId(''); notifySuccess('Sample report approved for the demo community.'); }} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"><FiCheck aria-hidden="true" />Approve report</button>
                      <button type="button" onClick={() => { const reason = document.getElementById(`reject-reason-${problem.id}`)?.value || REJECT_REASONS[0]; updateProblem(problem.id, { status: 'Rejected', rejectReason: reason }); setSelectedId(''); showToast('Sample report marked as rejected.', 'info'); }} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-100"><FiX aria-hidden="true" />Reject report</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <DemoEmpty title="Review queue is clear">All sample reports have been reviewed. Switch to Citizen and submit another report to see it appear here.</DemoEmpty>
            )}
          </>
        )}

        {role === ROLES.ADMIN && tab === 'all' && (
          <>
            <SectionHeading eyebrow="Moderation history" title="All sample reports" description="Approved, pending, and rejected reports in this in-memory demo." />
            {renderProblemGrid(problems, null, true)}
          </>
        )}

        {role === ROLES.STUDENT && tab === 'browse' && (
          <>
            <SectionHeading eyebrow="Student workspace" title="Approved civic challenges" description="Express interest to add a challenge to My Work, or submit a sample solution." />
            <ProblemFilters search={search} setSearch={setSearch} category={category} setCategory={setCategory} />
            {renderProblemGrid(approvedProblems, (problem) => (
              <>
                <button type="button" onClick={() => toggleInterest(problem)} className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 ${interestedIds.includes(problem.id) ? 'bg-green-50 text-green-800 hover:bg-green-100' : 'bg-[#2563EB] text-white hover:bg-blue-700'}`}>
                  <FiHeart aria-hidden="true" className="h-4 w-4" />{interestedIds.includes(problem.id) ? 'Interested' : 'I’m interested'}
                </button>
                <button type="button" onClick={() => setProjectTarget((current) => current === problem.id ? '' : problem.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <FiFileText aria-hidden="true" className="h-4 w-4" />Submit solution
                </button>
              </>
            ))}
            {projectTarget && (
              <form onSubmit={submitProject} className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Student submission</p><h3 className="mt-1 text-lg font-bold text-slate-900">Share a project or solution</h3><p className="mt-1 text-sm text-slate-600">{problems.find((item) => item.id === projectTarget)?.title}</p></div>
                  <button type="button" onClick={() => setProjectTarget('')} aria-label="Close solution form" className="rounded-lg p-2 text-slate-500 hover:bg-white"><FiX aria-hidden="true" /></button>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-semibold text-slate-700">Project title<input name="projectTitle" required maxLength={100} className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm font-normal focus:ring-2 focus:ring-blue-500" placeholder="Prototype or solution name" /></label>
                  <label className="text-sm font-semibold text-slate-700">Solution link (optional)<input name="solutionLink" type="url" maxLength={500} className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm font-normal focus:ring-2 focus:ring-blue-500" placeholder="https://example.com" /></label>
                  <label className="text-sm font-semibold text-slate-700 sm:col-span-2">What did you build or learn?<textarea name="projectDescription" required minLength={20} maxLength={2000} rows={4} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm font-normal focus:ring-2 focus:ring-blue-500" placeholder="Describe the approach, prototype, or next step." /></label>
                </div>
                <button type="submit" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Submit sample solution <FiArrowRight aria-hidden="true" /></button>
              </form>
            )}
          </>
        )}

        {role === ROLES.STUDENT && tab === 'work' && (
          <>
            <SectionHeading eyebrow="Student workspace" title="My work & solutions" description="Sample interest and project activity for the demo student." />
            {projects.filter((project) => project.studentName === 'Demo Student').length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {projects.filter((project) => project.studentName === 'Demo Student').map((project) => (
                  <article key={project.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]"><FiTool aria-hidden="true" /></span><StatusBadge status={project.status} /></div>
                    <h3 className="mt-4 font-bold text-slate-900">{project.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{project.problemTitle}</p>
                    {project.description && <p className="mt-3 text-sm leading-6 text-slate-600">{project.description}</p>}
                    {project.link && <p className="mt-3 break-all text-sm text-[#2563EB]">{project.link}</p>}
                  </article>
                ))}
              </div>
            ) : (
              <DemoEmpty title="No student work yet">Browse approved challenges and express interest to start your first sample work item.</DemoEmpty>
            )}
          </>
        )}

        {role === ROLES.INDUSTRY && tab === 'opportunities' && (
          <>
            <SectionHeading eyebrow="Industry workspace" title="Open civic opportunities" description="Browse approved challenges, add a technical suggestion, or offer to collaborate." />
            <ProblemFilters search={search} setSearch={setSearch} category={category} setCategory={setCategory} />
            {renderProblemGrid(approvedProblems, (problem) => (
              <>
                <button type="button" onClick={() => setSuggestionTarget((current) => current === problem.id ? '' : problem.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-2.5 text-sm font-semibold text-white hover:bg-blue-700"><FiMessageSquare aria-hidden="true" className="h-4 w-4" />Add suggestion</button>
                <button type="button" onClick={() => offerCollaboration(problem)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"><FiBriefcase aria-hidden="true" className="h-4 w-4" />{myCollaborations.some((item) => item.problemId === problem.id) ? 'Withdraw offer' : 'Offer collaboration'}</button>
              </>
            ))}
            {suggestionTarget && (
              <form onSubmit={submitSuggestion} className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Industry suggestion</p><h3 className="mt-1 text-lg font-bold text-slate-900">{problems.find((item) => item.id === suggestionTarget)?.title}</h3></div>
                  <button type="button" onClick={() => setSuggestionTarget('')} aria-label="Close suggestion form" className="rounded-lg p-2 text-slate-500 hover:bg-white"><FiX aria-hidden="true" /></button>
                </div>
                <label className="mt-4 block text-sm font-semibold text-slate-700">Practical next step<textarea name="suggestion" required minLength={20} maxLength={1000} rows={4} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm font-normal focus:ring-2 focus:ring-indigo-500" placeholder="Share a technical suggestion or implementation consideration." /></label>
                <button type="submit" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800">Post sample suggestion <FiArrowRight aria-hidden="true" /></button>
              </form>
            )}
          </>
        )}

        {role === ROLES.INDUSTRY && tab === 'partners' && (
          <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <SectionHeading eyebrow="Partner activity" title="Collaborations" description="Sample offers between industry partners and student teams." />
              <div className="mt-4 space-y-3">
                {collaborations.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold text-slate-900">{item.problemTitle}</p><StatusBadge status={item.status} /></div>
                    <p className="mt-2 text-xs text-slate-600">{item.studentName} · {item.industryName}</p>
                  </div>
                ))}
                {!collaborations.length && <DemoEmpty title="No collaboration offers">Offer collaboration on an approved opportunity to start a sample partnership.</DemoEmpty>}
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <h3 className="text-sm font-bold text-slate-900">Suggestions shared in the demo</h3>
                <div className="mt-3 space-y-3">
                  {suggestions.map((item) => (
                    <div key={item.id} className="rounded-xl bg-slate-50 p-3.5">
                      <p className="text-sm font-semibold text-slate-900">{item.problemTitle}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{item.text}</p>
                      <p className="mt-2 text-xs text-slate-500">{item.industryName} · {item.createdAt}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <SectionHeading eyebrow="Community feedback" title="Industry reviews" description="Example student feedback about partner collaboration." action={<span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800"><FiStar aria-hidden="true" className="fill-amber-400 text-amber-500" />4.5 <span className="text-xs font-medium">sample average</span></span>} />
              <div className="mt-4 space-y-3">
                {INITIAL_REVIEWS.map((review) => (
                  <article key={review.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold text-slate-900">{review.industryName}</p><p className="mt-0.5 text-xs text-slate-500">Reviewed by {review.studentName} · {review.date}</p></div><span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-amber-700"><FiStar aria-hidden="true" className="fill-amber-400 text-amber-500" />{review.rating}.0</span></div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{review.text}</p>
                  </article>
                ))}
              </div>
              <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">These reviews are fictional examples for exploring the interface, not real partner ratings.</p>
            </section>
          </div>
        )}
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-100/70 px-4 py-3 text-xs leading-5 text-slate-600">
        <span>Demo actions reset when you refresh or leave this page. No activity is sent to CivicSolve’s API.</span>
        <button type="button" onClick={() => { setProblems(INITIAL_PROBLEMS); setProjects(INITIAL_PROJECTS); setSuggestions(INITIAL_SUGGESTIONS); setCollaborations(INITIAL_COLLABORATIONS); setInterestedIds(['demo-1']); setSelectedId(''); setSuggestionTarget(''); setProjectTarget(''); setSearch(''); setCategory('All'); notifySuccess('Demo data has been reset.'); }} className="min-h-9 rounded-lg px-3 font-semibold text-[#2563EB] hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          Reset demo
        </button>
      </div>
    </main>
  );
}
