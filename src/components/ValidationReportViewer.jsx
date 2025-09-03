import React from 'react'
import { CheckCircle, XCircle, AlertTriangle, Download, RotateCcw, TrendingUp, FileText } from 'lucide-react'

const ValidationReportViewer = ({ report, analysisResult, simulationResult, onStartNew }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'VERIFIED':
        return <CheckCircle className="w-8 h-8 text-green-600" />
      case 'FAILED':
        return <XCircle className="w-8 h-8 text-red-600" />
      case 'PARTIAL':
        return <AlertTriangle className="w-8 h-8 text-yellow-600" />
      default:
        return <AlertTriangle className="w-8 h-8 text-gray-600" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'VERIFIED':
        return 'text-green-800 bg-green-100 border-green-200'
      case 'FAILED':
        return 'text-red-800 bg-red-100 border-red-200'
      case 'PARTIAL':
        return 'text-yellow-800 bg-yellow-100 border-yellow-200'
      default:
        return 'text-gray-800 bg-gray-100 border-gray-200'
    }
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600'
    if (confidence >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 bg-green-600 rounded-full flex items-center justify-center">
          <FileText className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Validation Report Complete</h2>
        <p className="text-white/80">Comprehensive analysis and simulation validation results</p>
      </div>

      {/* Report Container */}
      <div className="bg-surface rounded-lg shadow-card overflow-hidden">
        {/* Report Header */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {getStatusIcon(report.validationStatus)}
              <div>
                <h3 className="text-xl font-bold text-white">Validation {report.validationStatus}</h3>
                <p className="text-white/80">Generated on {report.analysisDate}</p>
              </div>
            </div>
            <div className={`px-4 py-2 rounded-lg font-semibold ${getConfidenceColor(report.overallConfidence)} bg-white`}>
              {report.overallConfidence}% Overall Confidence
            </div>
          </div>
        </div>

        {/* Report Content */}
        <div className="p-6 space-y-8">
          {/* Executive Summary */}
          <div>
            <h4 className="text-xl font-semibold text-gray-900 mb-4">Executive Summary</h4>
            <div className={`p-6 rounded-lg border-2 ${getStatusColor(report.validationStatus)}`}>
              <p className="text-gray-800 leading-relaxed text-lg">
                {report.summary}
              </p>
            </div>
          </div>

          {/* Validation Metrics */}
          <div>
            <h4 className="text-xl font-semibold text-gray-900 mb-4">Validation Metrics</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  <h5 className="font-semibold text-gray-900">Analysis Confidence</h5>
                </div>
                <div className="text-3xl font-bold text-primary mb-1">{analysisResult.confidence}%</div>
                <p className="text-sm text-gray-600">AI paper analysis accuracy</p>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle className="w-6 h-6 text-accent" />
                  <h5 className="font-semibold text-gray-900">Simulation Accuracy</h5>
                </div>
                <div className="text-3xl font-bold text-accent mb-1">{simulationResult.accuracy}%</div>
                <p className="text-sm text-gray-600">Experimental reproduction fidelity</p>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <FileText className="w-6 h-6 text-green-600" />
                  <h5 className="font-semibold text-gray-900">Overall Validation</h5>
                </div>
                <div className="text-3xl font-bold text-green-600 mb-1">{report.overallConfidence}%</div>
                <p className="text-sm text-gray-600">Combined validation score</p>
              </div>
            </div>
          </div>

          {/* Simulation Results */}
          <div>
            <h4 className="text-xl font-semibold text-gray-900 mb-4">Simulation Deviations</h4>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Parameter</th>
                    <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Original Value</th>
                    <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Simulated Value</th>
                    <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">Deviation</th>
                  </tr>
                </thead>
                <tbody>
                  {simulationResult.deviations.map((deviation, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-4 py-3 font-medium">{deviation.parameter}</td>
                      <td className="border border-gray-300 px-4 py-3">{deviation.original}</td>
                      <td className="border border-gray-300 px-4 py-3">{deviation.simulated}</td>
                      <td className={`border border-gray-300 px-4 py-3 font-semibold ${
                        Math.abs(parseFloat(deviation.deviation)) < 5 ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {deviation.deviation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <h4 className="text-xl font-semibold text-gray-900 mb-4">Recommendations</h4>
            <div className="space-y-3">
              {report.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                  <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                    {index + 1}
                  </div>
                  <p className="text-blue-800">{recommendation}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="border-t pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="flex-1 flex items-center justify-center gap-3 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                <Download className="w-5 h-5" />
                Download Report (PDF)
              </button>
              <button
                onClick={onStartNew}
                className="flex-1 flex items-center justify-center gap-3 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <RotateCcw className="w-5 h-5" />
                Validate Another Paper
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ValidationReportViewer