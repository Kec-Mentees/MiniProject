import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiGrid,
  FiCheckSquare,
  FiClock,
  FiFolder,
  FiMenu,
  FiX,
} from 'react-icons/fi';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/admin/verify', label: 'Verify Problems', icon: FiCheckSquare },
  { to: '/admin/history', label: 'All History', icon: FiClock },
  { to: '/admin/projects', label: 'View Projects', icon: FiFolder },
];

export default function AdminLayout({ title, subtitle, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#2563EB] text-white shadow-xs'
        : 'text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Mobile Sidebar Toggle */}
        <div className="lg:hidden flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-xs">
          <span className="text-sm font-bold text-slate-900">Admin Navigation</span>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 text-slate-700"
          >
            <FiMenu className="w-4 h-4" />
            Menu
          </button>
        </div>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-[9000] lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="relative w-64 max-w-[80vw] bg-white h-full p-4 shadow-xl z-10 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                <span className="font-bold text-slate-900">Admin Panel</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close admin menu"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {ADMIN_LINKS.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setDrawerOpen(false)}
                    className={navLinkClass}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </NavLink>
                ))}
              </nav>
            </aside>
          </div>
        )}

        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">
          <div className="sticky top-24 bg-white border border-slate-200 rounded-2xl p-3 shadow-sm space-y-1">
            <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Admin Panel
            </p>
            {ADMIN_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navLinkClass}>
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 space-y-6">
          {(title || subtitle) && (
            <div>
              {title && <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{title}</h1>}
              {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
