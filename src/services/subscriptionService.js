import { supabase } from '../lib/supabase';

// Subscription tier limits
export const SUBSCRIPTION_TIERS = {
  free: {
    name: 'Free',
    price: 0,
    paperLimit: 3,
    simulationLimit: 5,
    features: [
      'Basic paper analysis',
      'Standard simulation precision',
      'PDF validation reports',
      'Email support'
    ]
  },
  basic: {
    name: 'Basic',
    price: 9.99,
    paperLimit: 10,
    simulationLimit: 20,
    features: [
      'Advanced paper analysis',
      'High simulation precision',
      'PDF validation reports',
      'Priority email support',
      'API access'
    ]
  },
  pro: {
    name: 'Professional',
    price: 29.99,
    paperLimit: 50,
    simulationLimit: 100,
    features: [
      'Advanced paper analysis',
      'Ultra simulation precision',
      'PDF & interactive validation reports',
      'Priority support',
      'API access',
      'Custom simulation parameters',
      'Batch processing'
    ]
  },
  enterprise: {
    name: 'Enterprise',
    price: 99.99,
    paperLimit: 999999, // Unlimited
    simulationLimit: 999999, // Unlimited
    features: [
      'All Professional features',
      'Unlimited papers and simulations',
      'Dedicated support',
      'Custom integrations',
      'Team collaboration',
      'Advanced analytics'
    ]
  }
};

/**
 * Get user's subscription tier
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - Subscription tier data
 */
export const getUserSubscriptionTier = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('subscriptionTier')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    
    const tierName = data.subscriptionTier || 'free';
    return {
      ...SUBSCRIPTION_TIERS[tierName],
      tierName
    };
  } catch (error) {
    console.error('Error getting subscription tier:', error);
    // Default to free tier on error
    return {
      ...SUBSCRIPTION_TIERS.free,
      tierName: 'free'
    };
  }
};

/**
 * Update user's subscription tier
 * @param {string} userId - User ID
 * @param {string} tierName - Tier name (free, basic, pro, enterprise)
 * @returns {Promise<Object>} - Updated user data
 */
export const updateSubscriptionTier = async (userId, tierName) => {
  try {
    // Validate tier name
    if (!SUBSCRIPTION_TIERS[tierName]) {
      throw new Error(`Invalid subscription tier: ${tierName}`);
    }
    
    const { data, error } = await supabase
      .from('users')
      .update({ subscriptionTier: tierName })
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error updating subscription tier:', error);
    throw new Error(`Failed to update subscription: ${error.message}`);
  }
};

/**
 * Check if user has reached their paper limit
 * @param {string} userId - User ID
 * @returns {Promise<boolean>} - Whether user has reached their limit
 */
export const hasReachedPaperLimit = async (userId) => {
  try {
    // Get user's subscription tier
    const tier = await getUserSubscriptionTier(userId);
    
    // Count user's papers
    const { count, error } = await supabase
      .from('papers')
      .select('id', { count: 'exact', head: true })
      .eq('userId', userId);
    
    if (error) throw error;
    
    return count >= tier.paperLimit;
  } catch (error) {
    console.error('Error checking paper limit:', error);
    // Default to true on error (safer)
    return true;
  }
};

/**
 * Check if user has reached their simulation limit
 * @param {string} userId - User ID
 * @returns {Promise<boolean>} - Whether user has reached their limit
 */
export const hasReachedSimulationLimit = async (userId) => {
  try {
    // Get user's subscription tier
    const tier = await getUserSubscriptionTier(userId);
    
    // Count user's simulations
    const { count, error } = await supabase
      .from('validation_runs')
      .select('validation_runs.id', { count: 'exact', head: true })
      .eq('papers.userId', userId)
      .join('papers', { 'validation_runs.paperId': 'papers.id' });
    
    if (error) throw error;
    
    return count >= tier.simulationLimit;
  } catch (error) {
    console.error('Error checking simulation limit:', error);
    // Default to true on error (safer)
    return true;
  }
};

/**
 * Get user's usage statistics
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - Usage statistics
 */
export const getUserUsageStats = async (userId) => {
  try {
    // Get user's subscription tier
    const tier = await getUserSubscriptionTier(userId);
    
    // Count user's papers
    const { count: paperCount, error: paperError } = await supabase
      .from('papers')
      .select('id', { count: 'exact', head: true })
      .eq('userId', userId);
    
    if (paperError) throw paperError;
    
    // Count user's simulations
    const { count: simulationCount, error: simulationError } = await supabase
      .from('validation_runs')
      .select('validation_runs.id', { count: 'exact', head: true })
      .eq('papers.userId', userId)
      .join('papers', { 'validation_runs.paperId': 'papers.id' });
    
    if (simulationError) throw simulationError;
    
    return {
      tier: tier.tierName,
      tierName: tier.name,
      paperCount,
      paperLimit: tier.paperLimit,
      paperPercentage: Math.round((paperCount / tier.paperLimit) * 100),
      simulationCount,
      simulationLimit: tier.simulationLimit,
      simulationPercentage: Math.round((simulationCount / tier.simulationLimit) * 100)
    };
  } catch (error) {
    console.error('Error getting usage stats:', error);
    throw new Error(`Failed to get usage statistics: ${error.message}`);
  }
};

