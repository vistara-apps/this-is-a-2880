/**
 * Format error messages for display
 * @param {Error|string} error - Error object or message
 * @returns {string} - Formatted error message
 */
export const formatErrorMessage = (error) => {
  if (!error) return 'An unknown error occurred';
  
  if (typeof error === 'string') return error;
  
  // Handle Supabase errors
  if (error.code && error.message) {
    switch (error.code) {
      case 'PGRST116':
        return 'Resource not found';
      case '23505':
        return 'A record with this information already exists';
      case '42501':
        return 'You do not have permission to perform this action';
      case '23503':
        return 'This operation would violate referential integrity';
      default:
        return error.message;
    }
  }
  
  // Handle OpenAI errors
  if (error.type && error.type.startsWith('openai')) {
    switch (error.type) {
      case 'openai_rate_limit_exceeded':
        return 'API rate limit exceeded. Please try again later.';
      case 'openai_authentication_error':
        return 'Authentication error with AI service. Please contact support.';
      case 'openai_server_error':
        return 'AI service is currently unavailable. Please try again later.';
      default:
        return error.message || 'Error with AI service';
    }
  }
  
  // Handle Pinata errors
  if (error.message && error.message.includes('Pinata')) {
    if (error.message.includes('rate limit')) {
      return 'File storage service rate limit exceeded. Please try again later.';
    }
    if (error.message.includes('unauthorized')) {
      return 'Authentication error with file storage service. Please contact support.';
    }
    return 'Error with file storage service: ' + error.message;
  }
  
  // Handle PDF processing errors
  if (error.message && error.message.includes('PDF')) {
    return 'Error processing PDF file: ' + error.message;
  }
  
  // Handle network errors
  if (error.message && (
    error.message.includes('network') || 
    error.message.includes('Network') ||
    error.message.includes('fetch') ||
    error.message.includes('Failed to fetch')
  )) {
    return 'Network error. Please check your internet connection and try again.';
  }
  
  // Default error message
  return error.message || 'An unexpected error occurred';
};

/**
 * Group errors by type for reporting
 * @param {Array<Error|string>} errors - List of errors
 * @returns {Object} - Grouped errors by type
 */
export const groupErrorsByType = (errors) => {
  const grouped = {
    auth: [],
    api: [],
    validation: [],
    network: [],
    other: []
  };
  
  errors.forEach(error => {
    const message = typeof error === 'string' ? error : error.message;
    
    if (!message) {
      grouped.other.push('Unknown error');
      return;
    }
    
    if (message.includes('auth') || 
        message.includes('login') || 
        message.includes('password') ||
        message.includes('permission')) {
      grouped.auth.push(formatErrorMessage(error));
    } else if (message.includes('API') || 
               message.includes('OpenAI') || 
               message.includes('Pinata')) {
      grouped.api.push(formatErrorMessage(error));
    } else if (message.includes('valid') || 
               message.includes('required') || 
               message.includes('format')) {
      grouped.validation.push(formatErrorMessage(error));
    } else if (message.includes('network') || 
               message.includes('connection') || 
               message.includes('fetch')) {
      grouped.network.push(formatErrorMessage(error));
    } else {
      grouped.other.push(formatErrorMessage(error));
    }
  });
  
  // Remove empty categories
  Object.keys(grouped).forEach(key => {
    if (grouped[key].length === 0) {
      delete grouped[key];
    }
  });
  
  return grouped;
};

/**
 * Log error to console with additional context
 * @param {Error|string} error - Error object or message
 * @param {string} context - Context where error occurred
 * @param {Object} additionalData - Additional data for debugging
 */
export const logError = (error, context, additionalData = {}) => {
  console.error(`[${context}] Error:`, error);
  
  if (Object.keys(additionalData).length > 0) {
    console.error(`[${context}] Additional data:`, additionalData);
  }
  
  // In a production app, you might want to send this to an error tracking service
  // like Sentry, LogRocket, etc.
};

