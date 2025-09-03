import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Zap, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  BarChart2,
  Upload
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getUserPapers } from '../../services/paperService';
import { getUserUsageStats } from '../../services/subscriptionService';
import LoadingIndicator from '../common/LoadingIndicator';

const Dashboard = () => {
  const { user } = useAuth();
  const [papers, setPapers] = useState([]);
  const [usageStats, setUsageStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch user's papers and usage stats in parallel
        const [papersData, stats] = await Promise.all([
          getUserPapers(user.id),
          getUserUsageStats(user.id)
        ]);
        
        setPapers(papersData);
        setUsageStats(stats);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.id) {
      fetchDashboardData();
    }
  }, [user]);
  
  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <LoadingIndicator size="lg" label="Loading dashboard..." />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 my-6">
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
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user?.email?.split('@')[0] || 'Researcher'}</p>
      </div>
      
      {/* Usage Stats */}
      {usageStats && (
        <div className="mb-8 bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Subscription & Usage</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Subscription Tier */}
              <div className="bg-primary/5 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-700">Current Plan</h3>
                  <span className="px-2 py-1 text-xs font-medium bg-primary/20 text-primary rounded-full">
                    {usageStats.tierName}
                  </span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-4">
                  {usageStats.tier === 'free' ? 'Free Tier' : `${usageStats.tierName} Plan`}
                </p>
                {usageStats.tier === 'free' && (
                  <Link
                    to="/subscription"
                    className="text-sm font-medium text-primary hover:text-primary/80 flex items-center"
                  >
                    Upgrade your plan
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
                )}
              </div>
              
              {/* Paper Usage */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Papers</h3>
                <p className="text-2xl font-bold text-gray-900 mb-2">
                  {usageStats.paperCount} / {usageStats.paperLimit}
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-primary h-2.5 rounded-full" 
                    style={{ width: `${Math.min(usageStats.paperPercentage, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {usageStats.paperLimit - usageStats.paperCount} papers remaining
                </p>
              </div>
              
              {/* Simulation Usage */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Simulations</h3>
                <p className="text-2xl font-bold text-gray-900 mb-2">
                  {usageStats.simulationCount} / {usageStats.simulationLimit}
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-accent h-2.5 rounded-full" 
                    style={{ width: `${Math.min(usageStats.simulationPercentage, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {usageStats.simulationLimit - usageStats.simulationCount} simulations remaining
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Recent Papers */}
      <div className="mb-8 bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Recent Papers</h2>
          <Link
            to="/papers"
            className="text-sm font-medium text-primary hover:text-primary/80 flex items-center"
          >
            View all
            <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        
        <div className="divide-y divide-gray-200">
          {papers.length === 0 ? (
            <div className="p-6 text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-gray-400" />
              </div>
              <h3 className="text-sm font-medium text-gray-900 mb-1">No papers yet</h3>
              <p className="text-sm text-gray-500 mb-4">
                Upload your first physics research paper to start the validation process.
              </p>
              <Link
                to="/validate"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Paper
              </Link>
            </div>
          ) : (
            papers.slice(0, 5).map((paper) => (
              <div key={paper.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        <Link to={`/papers/${paper.id}`} className="hover:underline">
                          {paper.title}
                        </Link>
                      </h3>
                      <div className="mt-1 flex items-center text-xs text-gray-500">
                        <Clock className="w-3 h-3 mr-1" />
                        <span>
                          Uploaded {new Date(paper.uploadDate).toLocaleDateString()}
                        </span>
                      </div>
                      {paper.analysisResult && (
                        <div className="mt-2 flex items-center">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Analyzed
                          </span>
                          {paper.analysisResult.confidence && (
                            <span className="ml-2 text-xs text-gray-500">
                              {paper.analysisResult.confidence}% confidence
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <Link
                    to={`/papers/${paper.id}`}
                    className="flex-shrink-0 ml-2 text-gray-400 hover:text-gray-500"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload New Paper</h3>
            <p className="text-sm text-gray-500 mb-4">
              Start the validation process by uploading a physics research paper.
            </p>
            <Link
              to="/validate"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90"
            >
              Start New Validation
            </Link>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Run Simulation</h3>
            <p className="text-sm text-gray-500 mb-4">
              Configure and run simulations on your analyzed papers.
            </p>
            <Link
              to="/papers"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-accent hover:bg-accent/90"
            >
              View Papers
            </Link>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <BarChart2 className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">View Reports</h3>
            <p className="text-sm text-gray-500 mb-4">
              Access and download validation reports for your papers.
            </p>
            <Link
              to="/reports"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              View Reports
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

