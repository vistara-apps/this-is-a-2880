import React, { useState } from 'react'
import AppShell from './components/AppShell'
import PaperUploader from './components/PaperUploader'
import AnalysisResultCard from './components/AnalysisResultCard'
import SimulationConfigForm from './components/SimulationConfigForm'
import ValidationReportViewer from './components/ValidationReportViewer'

function App() {
  const [currentStep, setCurrentStep] = useState(1)
  const [paperData, setPaperData] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [simulationResult, setSimulationResult] = useState(null)
  const [validationReport, setValidationReport] = useState(null)

  const handlePaperUpload = (data) => {
    setPaperData(data)
    setCurrentStep(2)
    
    // Simulate analysis processing
    setTimeout(() => {
      setAnalysisResult({
        title: data.title,
        methodology: "The paper employs a quantum field theory approach to analyze particle interactions at high energy levels. The experimental setup involves a particle accelerator with specific beam configurations and detector arrays positioned at calculated angles.",
        keyFindings: [
          "Novel particle behavior observed at 14 TeV energy levels",
          "Cross-section measurements show 15% deviation from Standard Model predictions",
          "Statistical significance of 5.2σ achieved across all measurements"
        ],
        experimentalSetup: "Large Hadron Collider, ATLAS detector, proton-proton collisions",
        confidence: 87,
        processingTime: "2.3 seconds"
      })
      setCurrentStep(3)
    }, 3000)
  }

  const handleSimulationRun = (parameters) => {
    setCurrentStep(4)
    
    // Simulate simulation processing
    setTimeout(() => {
      setSimulationResult({
        parameters,
        outcomes: [
          "Reproduced cross-section measurements within 3% accuracy",
          "Confirmed particle behavior patterns at specified energy levels",
          "Statistical analysis matches original findings"
        ],
        accuracy: 94,
        deviations: [
          { parameter: "Cross-section", original: "245.7 pb", simulated: "251.2 pb", deviation: "+2.2%" },
          { parameter: "Energy threshold", original: "13.8 TeV", simulated: "13.9 TeV", deviation: "+0.7%" }
        ],
        confidence: 94
      })
      
      // Generate validation report
      setTimeout(() => {
        setValidationReport({
          paperTitle: paperData.title,
          analysisDate: new Date().toLocaleDateString(),
          validationStatus: "VERIFIED",
          overallConfidence: 91,
          summary: "The submitted research paper has been successfully validated through automated analysis and simulation reproduction. Key findings are reproducible with high confidence.",
          recommendations: [
            "Consider investigating the 2.2% cross-section deviation for potential systematic improvements",
            "Extend energy range analysis to validate findings at higher thresholds",
            "Recommend peer review focusing on statistical methodology"
          ]
        })
        setCurrentStep(5)
      }, 2000)
    }, 4000)
  }

  const resetFlow = () => {
    setCurrentStep(1)
    setPaperData(null)
    setAnalysisResult(null)
    setSimulationResult(null)
    setValidationReport(null)
  }

  return (
    <AppShell currentStep={currentStep} onReset={resetFlow}>
      <div className="w-full max-w-6xl mx-auto px-4 py-8">
        {currentStep === 1 && (
          <PaperUploader onUpload={handlePaperUpload} />
        )}
        
        {currentStep === 2 && (
          <div className="text-center">
            <div className="animate-pulse-gentle">
              <div className="w-16 h-16 mx-auto mb-4 bg-primary rounded-full flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Analyzing Your Paper</h3>
              <p className="text-white/80">AI is extracting methodologies and key findings...</p>
            </div>
          </div>
        )}
        
        {currentStep === 3 && analysisResult && (
          <AnalysisResultCard 
            result={analysisResult} 
            onProceedToSimulation={() => setCurrentStep(3.5)} 
          />
        )}
        
        {currentStep === 3.5 && (
          <SimulationConfigForm onRunSimulation={handleSimulationRun} />
        )}
        
        {currentStep === 4 && (
          <div className="text-center">
            <div className="animate-pulse-gentle">
              <div className="w-16 h-16 mx-auto mb-4 bg-accent rounded-full flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Running Simulation</h3>
              <p className="text-white/80">Reproducing experimental conditions and validating results...</p>
            </div>
          </div>
        )}
        
        {currentStep === 5 && validationReport && (
          <ValidationReportViewer 
            report={validationReport}
            analysisResult={analysisResult}
            simulationResult={simulationResult}
            onStartNew={resetFlow}
          />
        )}
      </div>
    </AppShell>
  )
}

export default App