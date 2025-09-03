import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart2, 
  FileText, 
  Zap, 
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getUserUsageStats } from '../../services/subscriptionService';
import LoadingIndicator from '../common/LoadingIndicator';

const UsageStats = () => {
  const { user } = useAuth();
  const [usageStats, setUsageStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchUsageStats = async () => {
      try {
        setLoading(true);
        
        // Fetch user's usage statistics
        const stats = await getUserUsageStats(user.id);
        setUsageStats(stats);
      } catch (err) {
        console.error('Error fetching usage stats:', err);
        setError('Failed to load usage statistics. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.id) {
      fetchUsageStats();
    }
  }, [user]);
  
  if (loading) {
    return (
      <div className="min-h-[200px] flex items-center justify-center">
        <LoadingIndicator size="md" label="Loading usage statistics..." />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-red-800">Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 text-sm font-medium text-red-600 hover:text-red-800"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  if (!usageStats) {
    return null;
  }
  
  const isNearLimit = (current, limit) => {
    return (current / limit) >= 0.8;
  };
  
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
        <div className="flex items-center">
          <BarChart2 className="w-5 h-5 text-gray-500 mr-2" />
          <h2 className="text-lg font-medium text-gray-900">Usage Statistics</h2>
        </div>
        <Link
          to="/subscription"
          className="text-sm font-medium text-primary hover:text-primary/80"
        >
          Manage Subscription
        </Link>
      </div>
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-700">Current Plan</h3>
          <span className={`
            px-2 py-1 text-xs font-medium rounded-full
            ${usageStats.tier === 'free' ? 'bg-gray-100 text-gray-800' : 'bg-primary/10 text-primary'}
          `}>
            {usageStats.tierName}
          </span>
        </div>
        
        <div className="space-y-6">
          {/* Paper Usage */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <FileText className="w-4 h-4 text-gray-500 mr-2" />
                <h4 className="text-sm font-medium text-gray-700">Papers</h4>
              </div>
              <span className="text-sm text-gray-500">
                {usageStats.paperCount} / {usageStats.paperLimit}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className={`h-2.5 rounded-full ${
                  isNearLimit(usageStats.paperCount, usageStats.paperLimit) 
                    ? 'bg-yellow-500' 
                    : 'bg-primary'
                }`}
                style={{ width: `${Math.min(usageStats.paperPercentage, 100)}%` }}
              ></div>
            </div>
            {isNearLimit(usageStats.paperCount, usageStats.paperLimit) && (
              <div className="mt-2 flex items-center text-xs text-yellow-700">
                <AlertTriangle className="w-3 h-3 mr-1" />
                You're approaching your paper limit
              </div>
            )}
          </div>
          
          {/* Simulation Usage */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <Zap className="w-4 h-4 text-gray-500 mr-2" />
                <h4 className="text-sm font-medium text-gray-700">Simulations</h4>
              </div>
              <span className="text-sm text-gray-500">
                {usageStats.simulationCount} / {usageStats.simulationLimit}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className={`h-2.5 rounded-full ${
                  isNearLimit(usageStats.simulationCount, usageStats.simulationLimit) 
                    ? 'bg-yellow-500' 
                    : 'bg-accent'
                }`}
                style={{ width: `${Math.min(usageStats.simulationPercentage, 100)}%` }}
              ></div>
            </div>
            {isNearLimit(usageStats.simulationCount, usageStats.simulationLimit) && (
              <div className="mt-2 flex items-center text-xs text-yellow-700">
                <AlertTriangle className="w-3 h-3 mr-1" />
                You're approaching your simulation limit
              </div>
            )}
          </div>
        </div>
        
        {usageStats.tier === 'free' && (
          <div className="mt-6 p-4 bg-primary/5 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Upgrade for More</h4>
            <p className="text-sm text-gray-600 mb-3">
              Get more papers, simulations, and advanced features with our paid plans.
            </p>
            <Link
              to="/subscription"
              className="text-sm font-medium text-primary hover:text-primary/80 flex items-center"
            >
              View Plans
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsageStats;

