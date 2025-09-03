import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { SUBSCRIPTION_TIERS, updateSubscriptionTier } from '../../services/subscriptionService';

const SubscriptionPlans = () => {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  
  const handleSelectPlan = async (tierName) => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real app, this would redirect to a payment page
      // For now, we'll just update the subscription tier directly
      await updateSubscriptionTier(user.id, tierName);
      
      // Refresh user data
      await refreshUser();
      
      // Redirect to dashboard
      navigate('/dashboard', { 
        state: { 
          message: `Successfully subscribed to ${SUBSCRIPTION_TIERS[tierName].name} plan` 
        } 
      });
    } catch (err) {
      console.error('Error selecting plan:', err);
      setError('Failed to select subscription plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Subscription Plan</h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Select the plan that best fits your research validation needs. All plans include our core validation features.
        </p>
      </div>
      
      {error && (
        <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <p className="text-red-800">{error}</p>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        {Object.entries(SUBSCRIPTION_TIERS).map(([key, tier]) => (
          <div 
            key={key} 
            className={`
              border rounded-lg overflow-hidden transition-all duration-200
              ${key === 'pro' ? 'shadow-lg border-primary' : 'hover:shadow-md'}
            `}
          >
            {key === 'pro' && (
              <div className="bg-primary text-white text-center py-2 text-sm font-medium">
                Most Popular
              </div>
            )}
            
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{tier.name}</h3>
              <p className="text-3xl font-bold text-gray-900 mb-4">
                ${tier.price}
                <span className="text-sm font-normal text-gray-500">/month</span>
              </p>
              
              <div className="border-t border-gray-200 my-6"></div>
              
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-sm"><strong>{tier.paperLimit}</strong> papers per month</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-sm"><strong>{tier.simulationLimit}</strong> simulations per month</span>
                </li>
                {tier.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button
                onClick={() => handleSelectPlan(key)}
                disabled={loading}
                className={`
                  w-full py-3 rounded-lg font-medium transition-colors
                  ${loading 
                    ? 'bg-gray-400 text-white cursor-not-allowed' 
                    : key === 'pro'
                      ? 'bg-primary text-white hover:bg-primary/90'
                      : 'bg-white border border-primary text-primary hover:bg-primary/5'
                  }
                `}
              >
                {loading ? 'Processing...' : key === 'free' ? 'Get Started' : 'Select Plan'}
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="max-w-3xl mx-auto bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enterprise Solutions</h3>
        <p className="text-gray-600 mb-4">
          Need a custom solution for your research institution or organization? Our enterprise plans offer unlimited validations, dedicated support, and custom integrations.
        </p>
        <button
          onClick={() => window.location.href = 'mailto:enterprise@physicsai.example.com'}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Contact Sales
        </button>
      </div>
      
      <div className="max-w-3xl mx-auto mt-12">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Frequently Asked Questions</h3>
        <div className="space-y-4">
          <div className="border-b border-gray-200 pb-4">
            <h4 className="text-base font-medium text-gray-900 mb-2">Can I change my plan later?</h4>
            <p className="text-gray-600">
              Yes, you can upgrade or downgrade your plan at any time. Changes will take effect at the start of your next billing cycle.
            </p>
          </div>
          <div className="border-b border-gray-200 pb-4">
            <h4 className="text-base font-medium text-gray-900 mb-2">What happens if I exceed my monthly limits?</h4>
            <p className="text-gray-600">
              If you reach your monthly limit, you'll need to upgrade to a higher tier or wait until your limits reset at the start of your next billing cycle.
            </p>
          </div>
          <div className="border-b border-gray-200 pb-4">
            <h4 className="text-base font-medium text-gray-900 mb-2">Do you offer academic discounts?</h4>
            <p className="text-gray-600">
              Yes, we offer special pricing for academic institutions. Please contact our sales team for more information.
            </p>
          </div>
          <div className="border-b border-gray-200 pb-4">
            <h4 className="text-base font-medium text-gray-900 mb-2">How secure is my research data?</h4>
            <p className="text-gray-600">
              We take data security seriously. All uploads are encrypted and stored securely. We never share your research data with third parties.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPlans;

