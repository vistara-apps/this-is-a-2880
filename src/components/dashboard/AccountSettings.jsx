import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  CreditCard, 
  Shield, 
  Save,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { updateUserProfile } from '../../services/authService';
import { 
  getUserSubscriptionTier, 
  SUBSCRIPTION_TIERS, 
  updateSubscriptionTier 
} from '../../services/subscriptionService';
import LoadingIndicator from '../common/LoadingIndicator';

const AccountSettings = () => {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [subscription, setSubscription] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    organization: '',
    notifications: {
      email: true,
      reports: true
    }
  });
  
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        // Get user's subscription tier
        const tier = await getUserSubscriptionTier(user.id);
        setSubscription(tier);
        
        // Set form data from user profile
        setFormData({
          email: user.email || '',
          name: user.name || '',
          organization: user.organization || '',
          notifications: {
            email: user.notifications?.email !== false, // Default to true
            reports: user.notifications?.reports !== false // Default to true
          }
        });
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError('Failed to load user data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.id) {
      fetchUserData();
    }
  }, [user]);
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleNotificationChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [name]: checked
      }
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      // Update user profile
      await updateUserProfile(user.id, {
        name: formData.name,
        organization: formData.organization,
        notifications: formData.notifications
      });
      
      // Refresh user data
      await refreshUser();
      
      setSuccess('Account settings updated successfully');
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update account settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  
  const handleUpgradeSubscription = async (tierName) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      // In a real app, this would integrate with a payment processor
      // For now, we'll just update the subscription tier directly
      await updateSubscriptionTier(user.id, tierName);
      
      // Update local state
      setSubscription({
        ...SUBSCRIPTION_TIERS[tierName],
        tierName
      });
      
      // Refresh user data
      await refreshUser();
      
      setSuccess(`Subscription upgraded to ${SUBSCRIPTION_TIERS[tierName].name} plan`);
    } catch (err) {
      console.error('Error upgrading subscription:', err);
      setError('Failed to upgrade subscription. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <LoadingIndicator size="lg" label="Loading account settings..." />
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
        <p className="text-gray-600">Manage your account preferences and subscription</p>
      </div>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <p className="text-red-800">{error}</p>
        </div>
      )}
      
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
          <p className="text-green-800">{success}</p>
        </div>
      )}
      
      <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Profile Information</h2>
          <p className="mt-1 text-sm text-gray-500">Update your account details</p>
        </div>
        
        <div className="px-4 py-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed focus:outline-none"
                  placeholder="you@example.com"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Email cannot be changed. Contact support for assistance.
              </p>
            </div>
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                  placeholder="John Doe"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="organization" className="block text-sm font-medium text-gray-700">
                Organization / Institution
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  type="text"
                  id="organization"
                  name="organization"
                  value={formData.organization}
                  onChange={handleInputChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                  placeholder="University or Research Institution"
                />
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Notification Preferences</h3>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="flex items-center h-5">
                    <input
                      id="email-notifications"
                      name="email"
                      type="checkbox"
                      checked={formData.notifications.email}
                      onChange={handleNotificationChange}
                      className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="email-notifications" className="font-medium text-gray-700">
                      Email Notifications
                    </label>
                    <p className="text-gray-500">Receive updates about your validations and account.</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex items-center h-5">
                    <input
                      id="report-notifications"
                      name="reports"
                      type="checkbox"
                      checked={formData.notifications.reports}
                      onChange={handleNotificationChange}
                      className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="report-notifications" className="font-medium text-gray-700">
                      Report Notifications
                    </label>
                    <p className="text-gray-500">Receive notifications when validation reports are ready.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="pt-4">
              <button
                type="submit"
                disabled={saving}
                className={`
                  inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white
                  ${saving ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-primary/90'}
                `}
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {/* Subscription Section */}
      {subscription && (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Subscription</h2>
            <p className="mt-1 text-sm text-gray-500">Manage your subscription plan</p>
          </div>
          
          <div className="px-4 py-5 sm:p-6">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Current Plan</h3>
                  <p className="text-sm text-gray-500">
                    You are currently on the <span className="font-medium">{subscription.name}</span> plan.
                  </p>
                </div>
                <span className={`
                  px-3 py-1 text-sm font-medium rounded-full
                  ${subscription.tierName === 'free' ? 'bg-gray-100 text-gray-800' : 'bg-primary/10 text-primary'}
                `}>
                  {subscription.name}
                </span>
              </div>
              
              {subscription.tierName === 'free' && (
                <div className="mt-4 p-4 bg-primary/5 rounded-lg">
                  <p className="text-sm text-gray-700">
                    Upgrade to a paid plan to access more features and increase your usage limits.
                  </p>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(SUBSCRIPTION_TIERS)
                .filter(([key]) => key !== subscription.tierName) // Don't show current tier
                .map(([key, tier]) => (
                  <div key={key} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h4 className="text-lg font-medium text-gray-900 mb-2">{tier.name}</h4>
                    <p className="text-2xl font-bold text-gray-900 mb-4">
                      ${tier.price}<span className="text-sm font-normal text-gray-500">/month</span>
                    </p>
                    
                    <ul className="space-y-2 mb-6">
                      <li className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                        <span className="text-sm">{tier.paperLimit} papers</span>
                      </li>
                      <li className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                        <span className="text-sm">{tier.simulationLimit} simulations</span>
                      </li>
                      {tier.features.map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    
                    <button
                      onClick={() => handleUpgradeSubscription(key)}
                      disabled={saving}
                      className={`
                        w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md
                        ${saving 
                          ? 'bg-gray-400 text-white cursor-not-allowed' 
                          : key === 'free' 
                            ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                            : 'bg-primary text-white hover:bg-primary/90'
                        }
                      `}
                    >
                      {saving ? 'Processing...' : key === 'free' ? 'Downgrade' : 'Upgrade'}
                    </button>
                  </div>
                ))}
            </div>
            
            <div className="mt-6 flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <CreditCard className="w-5 h-5 text-gray-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-gray-700">Payment Information</h4>
                <p className="text-sm text-gray-500 mt-1">
                  Manage your payment methods and billing information in the billing portal.
                </p>
                <button
                  className="mt-2 text-sm font-medium text-primary hover:text-primary/80"
                  onClick={() => alert('This would open the billing portal in a real application')}
                >
                  Manage Billing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountSettings;

