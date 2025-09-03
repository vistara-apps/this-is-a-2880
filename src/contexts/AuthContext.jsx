import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { getUser, isAuthenticated } from '../services/authService';
import { logError } from '../utils/errorUtils';

// Create context
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setLoading(true);
        
        // Get current session
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        
        if (session) {
          // Get user data
          const userData = await getUser();
          setUser(userData);
        }
      } catch (err) {
        logError(err, 'AuthContext.initializeAuth');
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    initializeAuth();
    
    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        
        if (event === 'SIGNED_IN' && session) {
          const userData = await getUser();
          setUser(userData);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      }
    );
    
    // Clean up subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  // Check if user is authenticated
  const checkAuth = async () => {
    try {
      const isAuth = await isAuthenticated();
      return isAuth;
    } catch (err) {
      logError(err, 'AuthContext.checkAuth');
      return false;
    }
  };
  
  // Refresh user data
  const refreshUser = async () => {
    try {
      if (!session) return;
      
      const userData = await getUser();
      setUser(userData);
    } catch (err) {
      logError(err, 'AuthContext.refreshUser');
    }
  };
  
  // Sign out
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
    } catch (err) {
      logError(err, 'AuthContext.signOut');
      setError(err.message);
    }
  };
  
  // Context value
  const value = {
    user,
    session,
    loading,
    error,
    isAuthenticated: !!session,
    checkAuth,
    refreshUser,
    signOut
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

