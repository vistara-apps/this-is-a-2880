import { supabase, signUp, signIn, signOut, getCurrentUser, getSession } from '../lib/supabase';

/**
 * Register a new user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - User data
 */
export const registerUser = async (email, password) => {
  try {
    const { user, session } = await signUp(email, password);
    
    // Create user profile with default subscription tier
    if (user) {
      await supabase
        .from('users')
        .upsert({
          id: user.id,
          email: user.email,
          subscriptionTier: 'free',
          createdAt: new Date().toISOString(),
        });
    }
    
    return { user, session };
  } catch (error) {
    console.error('Registration error:', error);
    throw new Error(`Registration failed: ${error.message}`);
  }
};

/**
 * Login a user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - User data and session
 */
export const loginUser = async (email, password) => {
  try {
    const { user, session } = await signIn(email, password);
    return { user, session };
  } catch (error) {
    console.error('Login error:', error);
    throw new Error(`Login failed: ${error.message}`);
  }
};

/**
 * Logout the current user
 * @returns {Promise<void>}
 */
export const logoutUser = async () => {
  try {
    await signOut();
  } catch (error) {
    console.error('Logout error:', error);
    throw new Error(`Logout failed: ${error.message}`);
  }
};

/**
 * Get the current authenticated user
 * @returns {Promise<Object|null>} - User data or null if not authenticated
 */
export const getUser = async () => {
  try {
    const user = await getCurrentUser();
    
    if (user) {
      // Get additional user data from the database
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (error) throw error;
      
      // Combine auth user with database user data
      return {
        ...user,
        ...data
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>} - Whether user is authenticated
 */
export const isAuthenticated = async () => {
  try {
    const session = await getSession();
    return !!session;
  } catch (error) {
    console.error('Auth check error:', error);
    return false;
  }
};

/**
 * Update user profile
 * @param {string} userId - User ID
 * @param {Object} profileData - Profile data to update
 * @returns {Promise<Object>} - Updated user data
 */
export const updateUserProfile = async (userId, profileData) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update(profileData)
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Profile update error:', error);
    throw new Error(`Profile update failed: ${error.message}`);
  }
};

/**
 * Get user subscription tier
 * @param {string} userId - User ID
 * @returns {Promise<string>} - Subscription tier
 */
export const getUserSubscriptionTier = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('subscriptionTier')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    
    return data.subscriptionTier;
  } catch (error) {
    console.error('Error getting subscription tier:', error);
    return 'free'; // Default to free tier on error
  }
};

/**
 * Update user subscription tier
 * @param {string} userId - User ID
 * @param {string} tier - New subscription tier
 * @returns {Promise<Object>} - Updated user data
 */
export const updateSubscriptionTier = async (userId, tier) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update({ subscriptionTier: tier })
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Subscription update error:', error);
    throw new Error(`Subscription update failed: ${error.message}`);
  }
};

