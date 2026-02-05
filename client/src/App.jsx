import React, { Suspense } from 'react';
import ErrorBoundary from './components/Shared/ErrorBoundary';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/public/Home';
import Platform from './pages/public/Platform';
import Fairness from './pages/public/Fairness';
import Contact from './pages/public/Contact';
import Navbar from './components/Shared/Navbar';
import PublicLayout from './layouts/PublicLayout';
import AuthenticatedLayout from './layouts/AuthenticatedLayout';
import Profile from './pages/Profile';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Lazy Load Dashboards to prevent bundle crashes
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const ManagerDashboard = React.lazy(() => import('./pages/ManagerDashboard'));
const DriverDashboard = React.lazy(() => import('./pages/DriverDashboard'));
const CollectorDashboard = React.lazy(() => import('./pages/CollectorDashboard'));
const DriverDetail = React.lazy(() => import('./pages/DriverDetail'));

// Lazy Load Driver Feature Pages
const FairnessPayPage = React.lazy(() => import('./pages/driver/FairnessPayPage'));
const AutonomyPage = React.lazy(() => import('./pages/driver/AutonomyPage'));
const PerformancePage = React.lazy(() => import('./pages/driver/PerformancePage'));
const WellbeingPage = React.lazy(() => import('./pages/driver/WellbeingPage'));
const VehicleFairnessPage = React.lazy(() => import('./pages/driver/VehicleFairnessPage'));
const SupportPage = React.lazy(() => import('./pages/driver/SupportPage'));
const PredictiveInsightsPage = React.lazy(() => import('./pages/driver/PredictiveInsightsPage'));

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/" />;

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<div>Loading Dashboard...</div>}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Public Pages with Navbar + Footer */}
            <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
            <Route path="/platform" element={<PublicLayout><Platform /></PublicLayout>} />
            <Route path="/fairness" element={<PublicLayout><Fairness /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />

            {/* Profile Route (Protected) */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['admin', 'manager', 'driver', 'collector']}>
                <Profile />
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AuthenticatedLayout>
                  <AdminDashboard />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/manager" element={
              <ProtectedRoute allowedRoles={['manager']}>
                <AuthenticatedLayout>
                  <ManagerDashboard />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/manager/driver/:id" element={
              <ProtectedRoute allowedRoles={['manager']}>
                <AuthenticatedLayout>
                  <DriverDetail />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            {/* Driver Routes - Main Dashboard */}
            <Route path="/driver" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <AuthenticatedLayout>
                  <ErrorBoundary>
                    <DriverDashboard />
                  </ErrorBoundary>
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            {/* Driver Feature Pages */}
            <Route path="/driver/fairness" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <AuthenticatedLayout>
                  <ErrorBoundary>
                    <FairnessPayPage />
                  </ErrorBoundary>
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />
            <Route path="/driver/autonomy" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <AuthenticatedLayout>
                  <ErrorBoundary>
                    <AutonomyPage />
                  </ErrorBoundary>
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />
            <Route path="/driver/performance" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <AuthenticatedLayout>
                  <ErrorBoundary>
                    <PerformancePage />
                  </ErrorBoundary>
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />
            <Route path="/driver/wellbeing" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <AuthenticatedLayout>
                  <ErrorBoundary>
                    <WellbeingPage />
                  </ErrorBoundary>
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />
            <Route path="/driver/vehicle" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <AuthenticatedLayout>
                  <ErrorBoundary>
                    <VehicleFairnessPage />
                  </ErrorBoundary>
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />
            <Route path="/driver/support" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <AuthenticatedLayout>
                  <ErrorBoundary>
                    <SupportPage />
                  </ErrorBoundary>
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />
            <Route path="/driver/insights" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <AuthenticatedLayout>
                  <ErrorBoundary>
                    <PredictiveInsightsPage />
                  </ErrorBoundary>
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/collector" element={
              <ProtectedRoute allowedRoles={['collector']}>
                <AuthenticatedLayout>
                  <CollectorDashboard />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;
