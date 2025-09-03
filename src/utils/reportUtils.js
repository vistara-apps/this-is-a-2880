import { jsPDF } from 'jspdf';

/**
 * Generate a PDF validation report
 * @param {Object} report - Validation report data
 * @param {Object} analysisResult - Paper analysis results
 * @param {Object} simulationResult - Simulation results
 * @returns {Blob} - PDF file as Blob
 */
export const generatePdfReport = (report, analysisResult, simulationResult) => {
  try {
    // Create new PDF document
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 128);
    doc.text('PhysicsAI Validation Report', 105, 20, { align: 'center' });
    
    // Add paper title
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text(`Paper: ${report.paperTitle}`, 105, 30, { align: 'center' });
    
    // Add date
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${report.analysisDate}`, 105, 38, { align: 'center' });
    
    // Add validation status
    doc.setFontSize(14);
    doc.setTextColor(getStatusColor(report.validationStatus));
    doc.text(`Validation Status: ${report.validationStatus}`, 20, 50);
    
    // Add confidence score
    doc.setTextColor(0, 0, 0);
    doc.text(`Overall Confidence: ${report.overallConfidence}%`, 20, 60);
    
    // Add summary
    doc.setFontSize(14);
    doc.text('Executive Summary', 20, 75);
    doc.setFontSize(12);
    
    // Split summary into lines to fit page width
    const summaryLines = doc.splitTextToSize(report.summary, 170);
    doc.text(summaryLines, 20, 85);
    
    // Add recommendations
    let yPos = 85 + (summaryLines.length * 7);
    doc.setFontSize(14);
    doc.text('Recommendations', 20, yPos);
    yPos += 10;
    doc.setFontSize(12);
    
    report.recommendations.forEach((recommendation, index) => {
      const recLines = doc.splitTextToSize(`${index + 1}. ${recommendation}`, 170);
      doc.text(recLines, 20, yPos);
      yPos += (recLines.length * 7) + 5;
    });
    
    // Add new page for analysis and simulation results
    doc.addPage();
    
    // Add analysis results
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 128);
    doc.text('Paper Analysis Results', 105, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Methodology', 20, 35);
    
    doc.setFontSize(12);
    const methodologyLines = doc.splitTextToSize(analysisResult.methodology, 170);
    doc.text(methodologyLines, 20, 45);
    
    let analysisYPos = 45 + (methodologyLines.length * 7) + 10;
    
    doc.setFontSize(14);
    doc.text('Experimental Setup', 20, analysisYPos);
    analysisYPos += 10;
    
    doc.setFontSize(12);
    const setupLines = doc.splitTextToSize(analysisResult.experimentalSetup, 170);
    doc.text(setupLines, 20, analysisYPos);
    analysisYPos += (setupLines.length * 7) + 10;
    
    doc.setFontSize(14);
    doc.text('Key Findings', 20, analysisYPos);
    analysisYPos += 10;
    
    doc.setFontSize(12);
    analysisResult.keyFindings.forEach((finding, index) => {
      const findingLines = doc.splitTextToSize(`${index + 1}. ${finding}`, 170);
      doc.text(findingLines, 20, analysisYPos);
      analysisYPos += (findingLines.length * 7) + 5;
    });
    
    // Add new page for simulation results
    doc.addPage();
    
    // Add simulation results
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 128);
    doc.text('Simulation Results', 105, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Simulation Parameters', 20, 35);
    
    doc.setFontSize(12);
    let paramYPos = 45;
    Object.entries(simulationResult.parameters).forEach(([key, value]) => {
      doc.text(`${formatParameterName(key)}: ${value}`, 20, paramYPos);
      paramYPos += 7;
    });
    
    paramYPos += 10;
    doc.setFontSize(14);
    doc.text('Simulation Outcomes', 20, paramYPos);
    paramYPos += 10;
    
    doc.setFontSize(12);
    simulationResult.outcomes.forEach((outcome, index) => {
      const outcomeLines = doc.splitTextToSize(`${index + 1}. ${outcome}`, 170);
      doc.text(outcomeLines, 20, paramYPos);
      paramYPos += (outcomeLines.length * 7) + 5;
    });
    
    paramYPos += 5;
    doc.setFontSize(14);
    doc.text('Deviations', 20, paramYPos);
    paramYPos += 10;
    
    // Create table for deviations
    doc.setFontSize(10);
    const headers = ['Parameter', 'Original Value', 'Simulated Value', 'Deviation'];
    const data = simulationResult.deviations.map(d => [
      d.parameter,
      d.original,
      d.simulated,
      d.deviation
    ]);
    
    // Draw table
    const colWidths = [50, 40, 40, 30];
    const rowHeight = 10;
    
    // Draw header
    doc.setFillColor(240, 240, 240);
    doc.rect(20, paramYPos - 5, 160, rowHeight, 'F');
    
    headers.forEach((header, i) => {
      let xPos = 20;
      for (let j = 0; j < i; j++) {
        xPos += colWidths[j];
      }
      doc.text(header, xPos + 3, paramYPos);
    });
    
    paramYPos += rowHeight;
    
    // Draw rows
    data.forEach((row, rowIndex) => {
      if (rowIndex % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(20, paramYPos - 5, 160, rowHeight, 'F');
      }
      
      row.forEach((cell, cellIndex) => {
        let xPos = 20;
        for (let j = 0; j < cellIndex; j++) {
          xPos += colWidths[j];
        }
        doc.text(cell, xPos + 3, paramYPos);
      });
      
      paramYPos += rowHeight;
    });
    
    // Add footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text(`PhysicsAI Validate - Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
    }
    
    // Return PDF as blob
    return doc.output('blob');
  } catch (error) {
    console.error('Error generating PDF report:', error);
    throw new Error(`Failed to generate PDF report: ${error.message}`);
  }
};

/**
 * Get color for validation status
 * @param {string} status - Validation status
 * @returns {Array<number>} - RGB color values
 */
const getStatusColor = (status) => {
  switch (status) {
    case 'VERIFIED':
      return [0, 128, 0]; // Green
    case 'PARTIAL':
      return [255, 140, 0]; // Orange
    case 'FAILED':
      return [220, 0, 0]; // Red
    default:
      return [0, 0, 0]; // Black
  }
};

/**
 * Format parameter name for display
 * @param {string} name - Parameter name
 * @returns {string} - Formatted name
 */
const formatParameterName = (name) => {
  return name
    .replace(/([A-Z])/g, ' $1') // Add space before capital letters
    .replace(/^./, str => str.toUpperCase()) // Capitalize first letter
    .replace(/([a-z])([A-Z])/g, '$1 $2'); // Add space between camelCase
};

