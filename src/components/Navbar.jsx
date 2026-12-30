import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiLogOut, FiShield, FiCompass } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS, ROLES } from '../data/constants';
import { useToast } from './Toast';
import ConfirmDialog from './ConfirmDialog';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setLogoutConfirmOpen(false);
    setMobileOpen(false);
    showToast('Logged out successfully', 'info');
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) {
      return [
        { to: '/', label: 'Home' },
        { to: '/problems', label: 'Problems' },
        { to: '/guidelines', label: 'What to Report?' },
      ];
    }
    if (user.role === ROLES.CITIZEN) {
      return [
        { to: '/', label: 'Home' },
        { to: '/problems', label: 'Problems' },
        { to: '/citizen/submit', label: 'Submit Problem' },
        { to: '/citizen/my-problems', label: 'My Problems' },
        { to: '/guidelines', label: 'Guidelines' },
      ];
    }
    if (user.role === ROLES.STUDENT) {
      return [
        { to: '/student/browse', label: 'Browse Problems' },
        { to: '/student/my-work', label: 'My Work' },
        { to: '/student/upload-project', label: 'Upload Project' },
        { to: '/student/chats', label: 'Chats' },
        { to: '/guidelines', label: 'Guidelines' },
      ];
    }
    if (user.role === ROLES.INDUSTRY) {
      return [
        { to: '/industry/browse', label: 'Browse Problems' },
        { to: '/industry/suggestions', label: 'Add Suggestion' },
        { to: '/industry/my-suggestions', label: 'My Suggestions' },
        { to: '/industry/chats', label: 'Chats' },
        { to: '/guidelines', label: 'Guidelines' },
      ];
    }
    if (user.role === ROLES.ADMIN) {
      return [
        { to: '/admin/dashboard', label: 'Dashboard' },
        { to: '/admin/verify', label: 'Verify Problems' },
        { to: '/admin/history', label: 'All History' },
        { to: '/admin/projects', label: 'View Projects' },
        { to: '/problems', label: 'Public Problems' },
      ];
    }
    return [];
  };

  const links = [...getNavLinks(), { to: '/demo', label: 'Explore Demo' }];

  const roleBadgeClass = {
    citizen: 'bg-blue-100 text-blue-800 border-blue-200',
    student: 'bg-green-100 text-green-800 border-green-200',
    industry: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    admin: 'bg-amber-100 text-amber-800 border-amber-200',
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-[#2563EB] font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <>
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#16A34A] flex items-center justify-center text-white shadow-sm">
              <FiCompass className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Civic<span className="text-[#2563EB]">Solve</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {links.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop User Controls */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/profile"
                  aria-label="View your profile"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  {user.role === ROLES.ADMIN && <FiShield className="w-4 h-4 text-amber-600" />}
                  <span className="text-sm font-medium text-slate-800 max-w-[160px] truncate">
                    {user.role === ROLES.INDUSTRY && user.companyName
                      ? user.companyName
                      : user.name}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                      roleBadgeClass[user.role] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {ROLE_LABELS[user.role]}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setLogoutConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 border border-slate-300 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
                >
                  <FiLogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-xs"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            {mobileOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {user && (
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              aria-label="View your profile"
              className="flex items-center justify-between px-3 py-2.5 mb-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {user.role === ROLES.INDUSTRY && user.companyName ? user.companyName : user.name}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  roleBadgeClass[user.role] || ''
                }`}
              >
                {ROLE_LABELS[user.role]}
              </span>
            </Link>
          )}

          <div className="flex flex-col gap-1">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
            {user ? (
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-red-700 bg-red-50 border border-red-200 hover:bg-red-100"
              >
                <FiLogOut className="w-4 h-4" />
                Logout
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-50"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-[#2563EB] hover:bg-blue-700"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
    <ConfirmDialog
      isOpen={logoutConfirmOpen}
      title="Log out?"
      message="Are you sure you want to log out of your CivicSolve account?"
      confirmLabel="Log out"
      cancelLabel="Stay signed in"
      variant="danger"
      onConfirm={handleLogout}
      onCancel={() => setLogoutConfirmOpen(false)}
    />
    </>
  );
}
