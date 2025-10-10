import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import AppNavbar from './components/AppNavbar';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import JournalPage from './pages/JournalPage';
import JournalEntryDetailPage from './pages/JournalEntryDetailPage';
import AccountLinkingPage from './pages/AccountLinkingPage';
import LandingPage from './pages/LandingPage';
import KiteCallbackPage from './pages/KiteCallbackPage';

// Layout for authenticated routes
const ProtectedLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <AppNavbar />
      <Outlet />
    </div>
  );
};

// Prevents authenticated users from seeing the auth page
const UnprotectedRoute: React.FC = () => {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? <Navigate to="/dashboard" replace /> : <AuthPage />;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen bg-white text-gray-800 antialiased">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<UnprotectedRoute />} />
              
              {/* Kite callback route - needs to be accessible */}
              <Route path="/kite/callback" element={<KiteCallbackPage />} />

              {/* Protected routes */}
              <Route element={<ProtectedLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/journal" element={<JournalPage />} />
                <Route path="/journal/:id" element={<JournalEntryDetailPage />} />
                <Route path="/link-account" element={<AccountLinkingPage />} />
              </Route>
              
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;