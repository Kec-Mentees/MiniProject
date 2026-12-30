import { Component, lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import { ROLES } from '../data/constants';
import Navbar from '../components/Navbar';
import Chatbot from '../components/Chatbot';
import ProtectedRoute from '../components/ProtectedRoute';

const Home = lazy(() => import('../pages/Home'));
const Demo = lazy(() => import('../pages/Demo'));
const Guidelines = lazy(() => import('../pages/Guidelines'));
const PublicProblems = lazy(() => import('../pages/PublicProblems'));
const ProblemDetail = lazy(() => import('../pages/ProblemDetail'));
const NotFound = lazy(() => import('../pages/NotFound'));
const Login = lazy(() => import('../pages/auth/Login'));
const Signup = lazy(() => import('../pages/auth/Signup'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'));
const Profile = lazy(() => import('../pages/Profile'));
const SubmitProblem = lazy(() => import('../pages/citizen/SubmitProblem'));
const MyProblems = lazy(() => import('../pages/citizen/MyProblems'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const VerifyProblems = lazy(() => import('../pages/admin/VerifyProblems'));
const AllHistory = lazy(() => import('../pages/admin/AllHistory'));
const ViewProjects = lazy(() => import('../pages/admin/ViewProjects'));
const StudentBrowseProblems = lazy(() => import('../pages/student/BrowseProblems'));
const MyWork = lazy(() => import('../pages/student/MyWork'));
const UploadProject = lazy(() => import('../pages/student/UploadProject'));
const StudentChats = lazy(() => import('../pages/student/Chats'));
const IndustryBrowseProblems = lazy(() => import('../pages/industry/BrowseProblems'));
const Suggestions = lazy(() => import('../pages/industry/Suggestions'));
const MySuggestions = lazy(() => import('../pages/industry/MySuggestions'));
const IndustryChats = lazy(() => import('../pages/industry/Chats'));

class RouteErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main role="alert" className="flex-1 max-w-3xl mx-auto px-4 py-16 text-center">
          <h1 className="text-xl font-bold text-slate-900">This page could not be loaded</h1>
          <p className="mt-2 text-sm text-slate-600">
            Check your connection, then reload the page to try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700"
          >
            Reload page
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}

function AppShell() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <div className="flex-1">
        <Suspense
          fallback={
            <div role="status" aria-live="polite" className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
              Loading page...
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </div>
      <footer className="border-t border-slate-200 bg-white py-5 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>CivicSolve — Collaborative Civic Problem-Solving Platform</span>
          <span>Spring Boot REST API • PostgreSQL</span>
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
      { path: 'demo', element: <Demo /> },
      { path: 'problems', element: <PublicProblems /> },
      { path: 'problems/:id', element: <ProblemDetail /> },
      { path: 'guidelines', element: <Guidelines /> },
      { path: 'login', element: <Login /> },
      { path: 'signup', element: <Signup /> },
      { path: 'forgot-password', element: <ForgotPassword /> },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },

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
  return (
    <RouteErrorBoundary>
      <RouterProvider router={router} />
    </RouteErrorBoundary>
  );
}
