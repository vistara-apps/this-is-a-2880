import React, { useState } from 'react'
import { Upload, FileText, AlertCircle } from 'lucide-react'

const PaperUploader = ({ onUpload }) => {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleFileSelect = (file) => {
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file)
    } else {
      alert('Please select a PDF file.')
    }
  }

  const handleUploadClick = () => {
    if (!selectedFile) return
    
    setUploading(true)
    
    // Simulate upload process
    setTimeout(() => {
      const paperData = {
        title: selectedFile.name.replace('.pdf', ''),
        fileName: selectedFile.name,
        size: selectedFile.size,
        uploadDate: new Date().toISOString(),
        paperId: 'paper_' + Date.now()
      }
      
      onUpload(paperData)
      setUploading(false)
    }, 2000)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Upload Your Physics Research Paper
        </h2>
        <p className="text-lg text-white/80">
          Start the validation process by uploading your research paper (PDF format)
        </p>
      </div>

      <div className="bg-surface rounded-lg p-6 sm:p-8 shadow-card">
        <div
          className={`
            border-2 border-dashed rounded-lg p-8 sm:p-12 text-center transition-all duration-300
            ${isDragging 
              ? 'border-primary bg-primary/5' 
              : selectedFile 
                ? 'border-accent bg-accent/5' 
                : 'border-gray-300 hover:border-primary hover:bg-primary/5'
            }
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {selectedFile ? (
            <div className="space-y-4">
              <FileText className="w-16 h-16 mx-auto text-accent" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {selectedFile.name}
                </h3>
                <p className="text-sm text-gray-600">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
              <button
                onClick={() => setSelectedFile(null)}
                className="text-sm text-gray-500 hover:text-gray-700 underline"
              >
                Choose different file
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <Upload className="w-16 h-16 mx-auto text-gray-400" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Drop your PDF here, or click to browse
                </h3>
                <p className="text-sm text-gray-600">
                  Supports PDF files up to 50MB
                </p>
              </div>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => handleFileSelect(e.target.files[0])}
                className="hidden"
                id="file-input"
              />
              <label
                htmlFor="file-input"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Browse Files
              </label>
            </div>
          )}
        </div>

        {selectedFile && (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <strong>What happens next:</strong>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>AI will analyze your paper's methodology and findings</li>
                  <li>Simulation parameters will be extracted and configured</li>
                  <li>Independent verification through computational reproduction</li>
                  <li>Comprehensive validation report generation</li>
                </ul>
              </div>
            </div>

            <button
              onClick={handleUploadClick}
              disabled={uploading}
              className={`
                w-full flex items-center justify-center gap-3 px-6 py-4 rounded-lg font-semibold transition-all duration-200
                ${uploading
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : 'bg-accent text-white hover:bg-accent/90 hover:shadow-lg'
                }
              `}
            >
              {uploading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Uploading & Analyzing...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Start Validation Process
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default PaperUploader