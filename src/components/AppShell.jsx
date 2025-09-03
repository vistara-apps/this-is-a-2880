import React from 'react'
import { FileText, Zap, ClipboardCheck, RotateCcw } from 'lucide-react'

const AppShell = ({ children, currentStep, onReset }) => {
  const steps = [
    { id: 1, name: 'Upload Paper', icon: FileText },
    { id: 2, name: 'AI Analysis', icon: Zap },
    { id: 3, name: 'Simulation', icon: Zap },
    { id: 4, name: 'Validation Report', icon: ClipboardCheck }
  ]

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="border-b border-white/20 bg-white/10 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">PhysicsAI Validate</h1>
                <p className="text-sm text-white/80">Automated validation for your physics research</p>
              </div>
            </div>
            
            {currentStep > 1 && (
              <button
                onClick={onReset}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Start New Validation</span>
                <span className="sm:hidden">Reset</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon
            const isActive = currentStep >= step.id
            const isCurrent = Math.floor(currentStep) === step.id
            
            return (
              <div key={step.id} className="flex items-center gap-4">
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                    ${isActive 
                      ? 'bg-primary text-white shadow-lg' 
                      : 'bg-white/20 text-white/60'
                    }
                    ${isCurrent ? 'ring-2 ring-white/50 ring-offset-2 ring-offset-transparent' : ''}
                  `}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`
                    text-sm font-medium transition-colors duration-300
                    ${isActive ? 'text-white' : 'text-white/60'}
                  `}>
                    {step.name}
                  </span>
                </div>
                
                {index < steps.length - 1 && (
                  <div className={`
                    hidden sm:block w-8 h-0.5 transition-colors duration-300
                    ${currentStep > step.id ? 'bg-primary' : 'bg-white/20'}
                  `} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="pb-8">
        {children}
      </main>
    </div>
  )
}

export default AppShell