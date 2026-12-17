export default function StatusBadge({ status }) {
  const normalized = typeof status === 'string' ? status.toLowerCase() : '';
  const styles = {
    pending: 'bg-amber-100 text-amber-800 border-amber-200',
    approved: 'bg-green-100 text-green-800 border-green-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
    'in progress': 'bg-blue-100 text-blue-800 border-blue-200',
    completed: 'bg-green-100 text-green-800 border-green-200',
    accepted: 'bg-green-100 text-green-800 border-green-200',
    resolved: 'bg-green-100 text-green-800 border-green-200',
    dismissed: 'bg-slate-100 text-slate-700 border-slate-300',
  };

  const labels = {
    pending: 'Pending',
    resolved: 'Resolved',
    dismissed: 'Dismissed',
  };

  const cls = styles[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = labels[normalized] || status;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      {label}
    </span>
  );
}
