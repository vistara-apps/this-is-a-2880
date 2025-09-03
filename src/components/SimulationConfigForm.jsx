import React, { useState } from 'react'
import { Settings, Play, Info } from 'lucide-react'

const SimulationConfigForm = ({ onRunSimulation }) => {
  const [config, setConfig] = useState({
    energyLevel: '14',
    collisionType: 'proton-proton',
    detectorConfig: 'ATLAS',
    iterations: '1000000',
    precision: 'high'
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onRunSimulation(config)
  }

  const handleInputChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 bg-primary rounded-full flex items-center justify-center">
          <Settings className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Configure Simulation Parameters</h2>
        <p className="text-white/80">
          Adjust the simulation settings to match your experimental conditions
        </p>
      </div>

      <div className="bg-surface rounded-lg shadow-card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Energy Level */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Collision Energy (TeV)
            </label>
            <input
              type="number"
              value={config.energyLevel}
              onChange={(e) => handleInputChange('energyLevel', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              min="1"
              max="20"
              step="0.1"
            />
            <p className="text-xs text-gray-600 mt-1">Energy level for particle collisions (1-20 TeV)</p>
          </div>

          {/* Collision Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Collision Type
            </label>
            <select
              value={config.collisionType}
              onChange={(e) => handleInputChange('collisionType', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="proton-proton">Proton-Proton</option>
              <option value="proton-antiproton">Proton-Antiproton</option>
              <option value="electron-positron">Electron-Positron</option>
              <option value="heavy-ion">Heavy Ion</option>
            </select>
          </div>

          {/* Detector Configuration */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Detector Configuration
            </label>
            <select
              value={config.detectorConfig}
              onChange={(e) => handleInputChange('detectorConfig', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="ATLAS">ATLAS</option>
              <option value="CMS">CMS</option>
              <option value="ALICE">ALICE</option>
              <option value="LHCb">LHCb</option>
            </select>
          </div>

          {/* Iterations */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Simulation Iterations
            </label>
            <select
              value={config.iterations}
              onChange={(e) => handleInputChange('iterations', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="100000">100,000 (Fast)</option>
              <option value="1000000">1,000,000 (Standard)</option>
              <option value="10000000">10,000,000 (High Precision)</option>
            </select>
          </div>

          {/* Precision */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Calculation Precision
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {['standard', 'high', 'ultra'].map((precision) => (
                <label key={precision} className="relative">
                  <input
                    type="radio"
                    name="precision"
                    value={precision}
                    checked={config.precision === precision}
                    onChange={(e) => handleInputChange('precision', e.target.value)}
                    className="sr-only"
                  />
                  <div className={`
                    p-4 border-2 rounded-lg cursor-pointer text-center transition-all duration-200
                    ${config.precision === precision
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-gray-200 hover:border-gray-300'
                    }
                  `}>
                    <div className="font-semibold capitalize">{precision}</div>
                    <div className="text-xs text-gray-600 mt-1">
                      {precision === 'standard' && '~2-3 minutes'}
                      {precision === 'high' && '~4-5 minutes'}
                      {precision === 'ultra' && '~8-10 minutes'}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <strong>Simulation Process:</strong>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>Monte Carlo event generation based on your parameters</li>
                  <li>Detector response simulation and reconstruction</li>
                  <li>Statistical analysis and comparison with original data</li>
                  <li>Validation report generation with confidence metrics</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-accent text-white rounded-lg hover:bg-accent/90 transition-all duration-200 font-semibold hover:shadow-lg"
          >
            <Play className="w-5 h-5" />
            Run Simulation Validation
          </button>
        </form>
      </div>
    </div>
  )
}

export default SimulationConfigForm