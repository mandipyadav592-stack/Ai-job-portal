import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import CandidateDashboard from './pages/CandidateDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import JobSearchPage from './pages/JobSearchPage';
import JobDetailPage from './pages/JobDetailPage';
import ProfilePage from './pages/ProfilePage';
import ApplicationsPage from './pages/ApplicationsPage';
import SavedJobsPage from './pages/SavedJobsPage';
import PostJobPage from './pages/PostJobPage';
import CandidatesPage from './pages/CandidatesPage';
import MessagesPage from './pages/MessagesPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AICareerTwinPage from './pages/AICareerTwinPage';
import MarketIntelligencePage from './pages/MarketIntelligencePage';
import AppLayout from './components/AppLayout';

// ---------------------------------------------------------------------------
// Protected Route
// ---------------------------------------------------------------------------
function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
      <Route path="/forgot-password" element={user ? <Navigate to="/dashboard" replace /> : <ForgotPasswordPage />} />
      {/* Job detail is public (SEO-friendly) */}
      <Route path="/jobs/:id" element={<JobDetailPage />} />

      {/* Protected: both roles */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout>
            {user?.role === 'candidate' ? <CandidateDashboard /> : <RecruiterDashboard />}
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/jobs" element={
        <ProtectedRoute>
          <AppLayout><JobSearchPage /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute>
          <AppLayout><ProfilePage /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/messages" element={
        <ProtectedRoute>
          <AppLayout><MessagesPage /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/analytics" element={
        <ProtectedRoute>
          <AppLayout><AnalyticsPage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Protected: candidate only */}
      <Route path="/applications" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <AppLayout><ApplicationsPage /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/saved-jobs" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <AppLayout><SavedJobsPage /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/career-twin" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <AppLayout><AICareerTwinPage /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/market-intent" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <AppLayout><MarketIntelligencePage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Protected: recruiter only */}
      <Route path="/post-job" element={
        <ProtectedRoute allowedRoles={['recruiter']}>
          <AppLayout><PostJobPage /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/candidates" element={
        <ProtectedRoute allowedRoles={['recruiter']}>
          <AppLayout><CandidatesPage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// ---------------------------------------------------------------------------
// App Root
// ---------------------------------------------------------------------------
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              fontFamily: 'var(--font-sans)',
              fontSize: '0.875rem',
              fontWeight: 500,
              borderRadius: '0.625rem',
              boxShadow: 'var(--shadow-lg)',
              maxWidth: 380,
            },
            success: {
              iconTheme: { primary: 'var(--green-500)', secondary: 'white' },
            },
            error: {
              iconTheme: { primary: 'var(--red-500)', secondary: 'white' },
            },
          }}
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
