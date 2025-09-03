import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import ProtectedRoute from '../components/common/ProtectedRoute';
import ErrorBoundary from '../components/common/ErrorBoundary';
import Navigation from '../components/common/Navigation';

// Auth Pages
import LoginForm from '../components/auth/LoginForm';
import SignupForm from '../components/auth/SignupForm';

// Dashboard Pages
import Dashboard from '../components/dashboard/Dashboard';
import ValidationHistory from '../components/dashboard/ValidationHistory';
import AccountSettings from '../components/dashboard/AccountSettings';

// Main App Pages
import App from '../App';
import SubscriptionPlans from '../components/subscription/SubscriptionPlans';

// Layout component to wrap authenticated pages
const AuthenticatedLayout = ({ children }) => {
  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gray-50">
        {children}
      </main>
    </>
  );
};

// Main router component
const AppRouter = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary showErrorDetails={process.env.NODE_ENV === 'development'}>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Navigate to="/validate" replace />} />
            
            <Route 
              path="/login" 
              element={
                <ProtectedRoute requireAuth={false}>
                  <div className="min-h-screen gradient-bg flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                    <LoginForm />
                  </div>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/signup" 
              element={
                <ProtectedRoute requireAuth={false}>
                  <div className="min-h-screen gradient-bg flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                    <SignupForm />
                  </div>
                </ProtectedRoute>
              } 
            />
            
            {/* Protected routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <Dashboard />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/papers" 
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <ValidationHistory />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/settings" 
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <AccountSettings />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/subscription" 
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <SubscriptionPlans />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/validate" 
              element={
                <ProtectedRoute>
                  <App />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch-all route */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default AppRouter;

