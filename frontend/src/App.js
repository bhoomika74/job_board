import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

import HomePage from './pages/HomePage';
import JobsPage from './pages/JobsPage';
import JobDetailPage from './pages/JobDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EmployerDashboard from './pages/EmployerDashboard';
import PostJobPage from './pages/PostJobPage';
import ApplicationsPage from './pages/ApplicationsPage';
import EmployerApplicationsPage from './pages/EmployerApplicationsPage';
import SavedJobsPage from './pages/SavedJobsPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Authenticated */}
          <Route path="/profile" element={
            <ProtectedRoute><ProfilePage /></ProtectedRoute>
          } />

          {/* Employer only */}
          <Route path="/employer/dashboard" element={
            <ProtectedRoute role="employer"><EmployerDashboard /></ProtectedRoute>
          } />
          <Route path="/employer/post-job" element={
            <ProtectedRoute role="employer"><PostJobPage /></ProtectedRoute>
          } />
          <Route path="/employer/jobs/:id/edit" element={
            <ProtectedRoute role="employer"><PostJobPage /></ProtectedRoute>
          } />
          <Route path="/employer/jobs/:id/applications" element={
            <ProtectedRoute role="employer"><EmployerApplicationsPage /></ProtectedRoute>
          } />

          {/* Seeker only */}
          <Route path="/seeker/applications" element={
            <ProtectedRoute role="seeker"><ApplicationsPage /></ProtectedRoute>
          } />
          <Route path="/seeker/saved" element={
            <ProtectedRoute role="seeker"><SavedJobsPage /></ProtectedRoute>
          } />

          {/* 404 */}
          <Route path="*" element={
            <div style={{ textAlign:'center', padding: '80px 24px' }}>
              <div style={{ fontSize: '4rem', marginBottom: 16 }}>404</div>
              <h2 style={{ fontFamily:'var(--font-display)', marginBottom: 8 }}>Page not found</h2>
              <a href="/" className="btn btn-primary" style={{ marginTop: 16 }}>Go Home</a>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
