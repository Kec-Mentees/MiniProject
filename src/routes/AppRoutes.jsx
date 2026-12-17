import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import { FiAlertTriangle, FiRotateCcw } from 'react-icons/fi';
import { ROLES } from '../data/constants';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Chatbot from '../components/Chatbot';
import ProtectedRoute from '../components/ProtectedRoute';
import { useToast } from '../components/Toast';

// Pages
import Home from '../pages/Home';
import Guidelines from '../pages/Guidelines';
import PublicProblems from '../pages/PublicProblems';
import ProblemDetail from '../pages/ProblemDetail';
import NotFound from '../pages/NotFound';
import Login from '../pages/auth/Login';
import Signup from '../pages/auth/Signup';
import SubmitProblem from '../pages/citizen/SubmitProblem';
import MyProblems from '../pages/citizen/MyProblems';
import AdminDashboard from '../pages/admin/AdminDashboard';
import VerifyProblems from '../pages/admin/VerifyProblems';
import AllHistory from '../pages/admin/AllHistory';
import ViewProjects from '../pages/admin/ViewProjects';
import StudentBrowseProblems from '../pages/student/BrowseProblems';
import MyWork from '../pages/student/MyWork';
import UploadProject from '../pages/student/UploadProject';
import StudentChats from '../pages/student/Chats';
import IndustryBrowseProblems from '../pages/industry/BrowseProblems';
import Suggestions from '../pages/industry/Suggestions';
import MySuggestions from '../pages/industry/MySuggestions';
import IndustryChats from '../pages/industry/Chats';

function AppShell() {
  const { storageError, handleResetDemo } = useAuth();
  const { showToast } = useToast();

  const onRecoverStorage = () => {
    const res = handleResetDemo();
    if (res.ok) {
      showToast('Demo data restored successfully!', 'success');
    } else {
      showToast(res.error || 'Could not restore demo data', 'error');
    }
  };

  if (storageError) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-red-200 rounded-2xl p-6 text-center shadow-lg space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
            <FiAlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Stored Data Missing or Corrupted</h1>
          <p className="text-sm text-slate-600">
            CivicSolve could not read its local browser data. Click below to restore the default
            demo dataset safely.
          </p>
          <button
            type="button"
            onClick={onRecoverStorage}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
          >
            <FiRotateCcw className="w-4 h-4" />
            Reset demo data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <footer className="border-t border-slate-200 bg-white py-5 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>CivicSolve — Collaborative Civic Problem-Solving Platform</span>
          <span>Frontend Demo Mode • Data saved in localStorage</span>
        </div>
      </footer>
      <Chatbot />
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Home /> },
      { path: 'problems', element: <PublicProblems /> },
      { path: 'problems/:id', element: <ProblemDetail /> },
      { path: 'guidelines', element: <Guidelines /> },
      { path: 'login', element: <Login /> },
      { path: 'signup', element: <Signup /> },

      // Citizen Routes
      {
        path: 'citizen/submit',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.CITIZEN]}>
            <SubmitProblem />
          </ProtectedRoute>
        ),
      },
      {
        path: 'citizen/my-problems',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.CITIZEN]}>
            <MyProblems />
          </ProtectedRoute>
        ),
      },

      // Admin Routes
      {
        path: 'admin/dashboard',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AdminDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/verify',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <VerifyProblems />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/history',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AllHistory />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/projects',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <ViewProjects />
          </ProtectedRoute>
        ),
      },

      // Student Routes
      {
        path: 'student/browse',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
            <StudentBrowseProblems />
          </ProtectedRoute>
        ),
      },
      {
        path: 'student/my-work',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
            <MyWork />
          </ProtectedRoute>
        ),
      },
      {
        path: 'student/upload-project',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
            <UploadProject />
          </ProtectedRoute>
        ),
      },
      {
        path: 'student/chats',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
            <StudentChats />
          </ProtectedRoute>
        ),
      },

      // Industry Routes
      {
        path: 'industry/browse',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.INDUSTRY]}>
            <IndustryBrowseProblems />
          </ProtectedRoute>
        ),
      },
      {
        path: 'industry/suggestions',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.INDUSTRY]}>
            <Suggestions />
          </ProtectedRoute>
        ),
      },
      {
        path: 'industry/my-suggestions',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.INDUSTRY]}>
            <MySuggestions />
          </ProtectedRoute>
        ),
      },
      {
        path: 'industry/chats',
        element: (
          <ProtectedRoute allowedRoles={[ROLES.INDUSTRY]}>
            <IndustryChats />
          </ProtectedRoute>
        ),
      },

      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function AppRoutes() {
  return <RouterProvider router={router} />;
}
