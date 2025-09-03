import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingIndicator from './LoadingIndicator';

/**
 * Protected route component that redirects to login if user is not authenticated
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if authenticated
 * @param {boolean} [props.requireAuth=true] - Whether authentication is required
 * @param {string} [props.redirectTo='/login'] - Where to redirect if not authenticated
 */
const ProtectedRoute = ({ 
  children, 
  requireAuth = true,
  redirectTo = '/login'
}) => {
  const { isAuthenticated, loading, checkAuth } = useAuth();
  const [checking, setChecking] = useState(true);
  const [isAuth, setIsAuth] = useState(false);
  const location = useLocation();
  
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        // If auth context is still loading, wait for it
        if (loading) return;
        
        // Double-check authentication status
        const authStatus = await checkAuth();
        setIsAuth(authStatus);
      } catch (error) {
        console.error('Auth verification error:', error);
        setIsAuth(false);
      } finally {
        setChecking(false);
      }
    };
    
    verifyAuth();
  }, [loading, checkAuth]);
  
  // Show loading indicator while checking auth
  if (loading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingIndicator size="lg" label="Verifying authentication..." />
      </div>
    );
  }
  
  // Handle authentication requirements
  if (requireAuth && !isAuth) {
    // Redirect to login if authentication is required but user is not authenticated
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  } else if (!requireAuth && isAuth) {
    // Redirect to dashboard if authentication is not required but user is authenticated
    // This is useful for login/signup pages that should redirect if already logged in
    return <Navigate to="/dashboard" replace />;
  }
  
  // Render children if authentication requirements are met
  return children;
};

export default ProtectedRoute;

