import React from 'react';

/**
 * Loading indicator component with different sizes and variants
 * @param {Object} props - Component props
 * @param {string} [props.size='md'] - Size of the indicator (sm, md, lg)
 * @param {string} [props.variant='primary'] - Color variant (primary, accent, white)
 * @param {string} [props.label] - Optional loading text
 * @param {boolean} [props.fullPage=false] - Whether to display as a full page overlay
 */
const LoadingIndicator = ({ 
  size = 'md', 
  variant = 'primary',
  label,
  fullPage = false
}) => {
  // Size mappings
  const sizeMap = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };
  
  // Color mappings
  const colorMap = {
    primary: 'border-primary border-t-transparent',
    accent: 'border-accent border-t-transparent',
    white: 'border-white border-t-transparent'
  };
  
  // Determine classes based on props
  const spinnerClasses = `
    ${sizeMap[size] || sizeMap.md}
    ${colorMap[variant] || colorMap.primary}
    rounded-full animate-spin
  `;
  
  // Full page loading overlay
  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
        <div className="bg-white rounded-lg p-6 shadow-lg flex flex-col items-center">
          <div className={spinnerClasses}></div>
          {label && (
            <p className="mt-4 text-gray-700 font-medium">{label}</p>
          )}
        </div>
      </div>
    );
  }
  
  // Regular loading indicator
  return (
    <div className="flex items-center justify-center">
      <div className={spinnerClasses}></div>
      {label && (
        <span className="ml-3 text-sm font-medium text-gray-700">{label}</span>
      )}
    </div>
  );
};

export default LoadingIndicator;

