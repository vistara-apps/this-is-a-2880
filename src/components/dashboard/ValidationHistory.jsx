import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Download,
  ChevronRight,
  Search,
  Filter
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getUserPapers } from '../../services/paperService';
import { getPaperValidationRuns } from '../../services/validationService';
import LoadingIndicator from '../common/LoadingIndicator';

const ValidationHistory = () => {
  const { user } = useAuth();
  const [papers, setPapers] = useState([]);
  const [validationRuns, setValidationRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  useEffect(() => {
    const fetchValidationHistory = async () => {
      try {
        setLoading(true);
        
        // Fetch user's papers
        const papersData = await getUserPapers(user.id);
        setPapers(papersData);
        
        // Fetch validation runs for each paper
        const runsPromises = papersData.map(paper => 
          getPaperValidationRuns(paper.id)
        );
        
        const runsResults = await Promise.all(runsPromises);
        
        // Flatten and combine with paper data
        const allRuns = runsResults.flat().map(run => {
          const paper = papersData.find(p => p.id === run.paperId);
          return {
            ...run,
            paperTitle: paper?.title || 'Unknown Paper'
          };
        });
        
        // Sort by date (newest first)
        allRuns.sort((a, b) => new Date(b.runDate) - new Date(a.runDate));
        
        setValidationRuns(allRuns);
      } catch (err) {
        console.error('Error fetching validation history:', err);
        setError('Failed to load validation history. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.id) {
      fetchValidationHistory();
    }
  }, [user]);
  
  // Filter validation runs based on search term and status filter
  const filteredRuns = validationRuns.filter(run => {
    const matchesSearch = run.paperTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
      (run.status && run.status.toLowerCase() === statusFilter.toLowerCase());
    
    return matchesSearch && matchesStatus;
  });
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'VERIFIED':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'FAILED':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'PARTIAL':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'VERIFIED':
        return 'bg-green-100 text-green-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'PARTIAL':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <LoadingIndicator size="lg" label="Loading validation history..." />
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
        <h1 className="text-2xl font-bold text-gray-900">Validation History</h1>
        <p className="text-gray-600">View all your paper validation runs</p>
      </div>
      
      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
            placeholder="Search by paper title..."
          />
        </div>
        
        <div className="sm:w-64">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter className="h-5 w-5 text-gray-400" />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
            >
              <option value="all">All Statuses</option>
              <option value="VERIFIED">Verified</option>
              <option value="PARTIAL">Partial</option>
              <option value="FAILED">Failed</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Validation Runs List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {filteredRuns.length === 0 ? (
          <div className="p-6 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">No validation runs found</h3>
            <p className="text-sm text-gray-500 mb-4">
              {validationRuns.length === 0 
                ? "You haven't run any validations yet."
                : "No validation runs match your search criteria."}
            </p>
            {validationRuns.length === 0 && (
              <Link
                to="/validate"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90"
              >
                Start New Validation
              </Link>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {filteredRuns.map((run) => (
              <li key={run.id}>
                <Link to={`/validations/${run.id}`} className="block hover:bg-gray-50">
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            {getStatusIcon(run.status)}
                          </div>
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-900">{run.paperTitle}</p>
                          <div className="mt-1 flex items-center">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(run.status)}`}>
                              {run.status || 'Completed'}
                            </span>
                            <span className="ml-2 flex items-center text-sm text-gray-500">
                              <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                              {new Date(run.runDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center">
                        {run.reportUrl && (
                          <a
                            href={run.reportUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mr-4 text-gray-400 hover:text-gray-500"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Download className="h-5 w-5" />
                          </a>
                        )}
                        <ChevronRight className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ValidationHistory;

