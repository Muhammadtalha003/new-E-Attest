import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@context/AuthContext';

// Layouts
import DashboardLayout from '@components/layouts/DashboardLayout';
import PublicLayout from '@components/layouts/PublicLayout';

// Auth Pages
import LoginPage from '@pages/auth/LoginPage';
import RegisterPage from '@pages/auth/RegisterPage';
import ForgotPasswordPage from '@pages/auth/ForgotPasswordPage';

// Public Pages
import HomePage from '@pages/public/HomePage';
import VerifyPage from '@pages/public/VerifyPage';
import VerificationResultPage from '@pages/public/VerificationResultPage';

// University Dashboard Pages
import UniversityDashboard from '@pages/university/UniversityDashboard';
import UniversityCredentials from '@pages/university/UniversityCredentials';
import UniversityStudents from '@pages/university/UniversityStudents';
import NewCredential from '@pages/university/NewCredential';
import CredentialDetails from '@pages/university/CredentialDetails';

// HEC Dashboard Pages
import HECDashboard from '@pages/hec/HECDashboard';
import HECPendingVerifications from '@pages/hec/HECPendingVerifications';
import HECVerificationDetails from '@pages/hec/HECVerificationDetails';
import HECCredentials from '@pages/hec/HECCredentials';
import HECRevocations from '@pages/hec/HECRevocations';

// Student Dashboard Pages
import StudentDashboard from '@pages/student/StudentDashboard';
import StudentCredentials from '@pages/student/StudentCredentials';
import StudentCredentialView from '@pages/student/StudentCredentialView';
import StudentVerificationRequests from '@pages/student/StudentVerificationRequests';

// Admin Pages
import AdminDashboard from '@pages/admin/AdminDashboard';
import AdminUsers from '@pages/admin/AdminUsers';
import AdminOrganizations from '@pages/admin/AdminOrganizations';
import AdminAuditLogs from '@pages/admin/AdminAuditLogs';

// Shared
import ProfilePage from '@pages/shared/ProfilePage';
import SettingsPage from '@pages/shared/SettingsPage';
import NotFoundPage from '@pages/shared/NotFoundPage';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// Redirect based on role
const RoleBasedRedirect = () => {
  const { user } = useAuth();

  switch (user?.role) {
    case 'university_admin':
      return <Navigate to="/university" replace />;
    case 'hec_verifier':
      return <Navigate to="/hec" replace />;
    case 'student':
      return <Navigate to="/student" replace />;
    case 'super_admin':
      return <Navigate to="/admin" replace />;
    default:
      return <Navigate to="/" replace />;
  }
};

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/verify/:verificationCode" element={<VerificationResultPage />} />
        <Route 
          path="/login" 
          element={isAuthenticated ? <RoleBasedRedirect /> : <LoginPage />} 
        />
        <Route 
          path="/register" 
          element={isAuthenticated ? <RoleBasedRedirect /> : <RegisterPage />} 
        />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* University Admin Routes */}
      <Route
        path="/university"
        element={
          <ProtectedRoute allowedRoles={['university_admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<UniversityDashboard />} />
        <Route path="credentials" element={<UniversityCredentials />} />
        <Route path="credentials/new" element={<NewCredential />} />
        <Route path="credentials/:id" element={<CredentialDetails />} />
        <Route path="students" element={<UniversityStudents />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* HEC Verifier Routes */}
      <Route
        path="/hec"
        element={
          <ProtectedRoute allowedRoles={['hec_verifier']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HECDashboard />} />
        <Route path="pending" element={<HECPendingVerifications />} />
        <Route path="pending/:id" element={<HECVerificationDetails />} />
        <Route path="credentials" element={<HECCredentials />} />
        <Route path="revocations" element={<HECRevocations />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Student Routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="credentials" element={<StudentCredentials />} />
        <Route path="credentials/:id" element={<StudentCredentialView />} />
        <Route path="verification-requests" element={<StudentVerificationRequests />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="organizations" element={<AdminOrganizations />} />
        <Route path="audit-logs" element={<AdminAuditLogs />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
