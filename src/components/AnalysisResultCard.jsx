import React from 'react'
import { CheckCircle, AlertTriangle, Clock, ArrowRight, FileText, Beaker } from 'lucide-react'

const AnalysisResultCard = ({ result, onProceedToSimulation }) => {
  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600 bg-green-100'
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 bg-accent rounded-full flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Analysis Complete</h2>
        <p className="text-white/80">AI has successfully analyzed your research paper</p>
      </div>

      <div className="bg-surface rounded-lg shadow-card overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-accent p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">{result.title}</h3>
              <div className="flex items-center gap-4 text-white/80 text-sm">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Processed in {result.processingTime}
                </span>
              </div>
            </div>
            <div className={`px-4 py-2 rounded-lg font-semibold ${getConfidenceColor(result.confidence)}`}>
              {result.confidence}% Confidence
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Methodology Section */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Extracted Methodology
            </h4>
            <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">
              {result.methodology}
            </p>
          </div>

          {/* Experimental Setup */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Beaker className="w-5 h-5 text-primary" />
              Experimental Setup
            </h4>
            <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
              {result.experimentalSetup}
            </p>
          </div>

          {/* Key Findings */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">Key Findings</h4>
            <div className="space-y-2">
              {result.keyFindings.map((finding, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{finding}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Next Steps */}
          <div className="border-t pt-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <h4 className="text-lg font-semibold text-gray-900">Ready for Simulation Validation</h4>
            </div>
            <p className="text-gray-600 mb-6">
              The analysis has identified key experimental parameters. Proceed to run a simulation 
              to independently verify the reported findings and validate the research outcomes.
            </p>
            
            <button
              onClick={onProceedToSimulation}
              className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold hover:shadow-lg"
            >
              <Beaker className="w-5 h-5" />
              Proceed to Simulation
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalysisResultCard