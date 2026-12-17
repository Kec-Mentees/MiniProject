import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getRoleHomePath, useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

function AccessDeniedRedirect({ to }) {
  const { showToast } = useToast();

  useEffect(() => {
    showToast('Access denied', 'error');
  }, [showToast]);

  return <Navigate to={to} replace />;
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-[#2563EB] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <AccessDeniedRedirect to={getRoleHomePath(user.role)} />;
  }

  return children;
}
