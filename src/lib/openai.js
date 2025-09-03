import OpenAI from 'openai';

// Initialize OpenAI client
const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

if (!apiKey) {
  console.error('Missing OpenAI API key. Please check your .env file.');
}

const openai = new OpenAI({
  apiKey: apiKey || 'dummy-key',
  dangerouslyAllowBrowser: true // Note: In production, you should use a backend proxy
});

/**
 * Analyzes a physics research paper using OpenAI
 * @param {string} paperText - The extracted text content from the PDF
 * @returns {Promise<Object>} - Analysis results including methodology, key findings, etc.
 */
export const analyzePaper = async (paperText) => {
  try {
    // Extract title from the first few lines
    const titleMatch = paperText.substring(0, 1000).match(/^(?:\s*\n)*(.+?)(?:\n|$)/);
    const title = titleMatch ? titleMatch[1].trim() : 'Untitled Research Paper';
    
    // Prepare the system prompt for paper analysis
    const systemPrompt = `
      You are PhysicsAI, an expert system specialized in analyzing physics research papers.
      Extract and organize the following information from the provided physics paper:
      
      1. Methodology: Describe the experimental or theoretical approach used in the paper
      2. Experimental Setup: Identify equipment, configurations, and parameters used
      3. Key Findings: List the 3-5 most significant results or conclusions
      4. Confidence Assessment: Provide a confidence score (0-100) for the paper's methodology and findings
      
      Format your response as a JSON object with the following structure:
      {
        "methodology": "detailed description of methods used",
        "experimentalSetup": "description of equipment and configuration",
        "keyFindings": ["finding 1", "finding 2", "finding 3"],
        "confidence": 85 // numerical value only
      }
    `;

    // Truncate paper text if too long (OpenAI has token limits)
    const truncatedText = paperText.length > 15000 
      ? paperText.substring(0, 15000) + "... [text truncated due to length]" 
      : paperText;

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: truncatedText }
      ],
      temperature: 0.3, // Lower temperature for more deterministic results
      response_format: { type: "json_object" }
    });

    // Parse the response
    const analysisResult = JSON.parse(response.choices[0].message.content);
    
    // Add processing metadata
    return {
      title,
      ...analysisResult,
      processingTime: `${(response.usage.total_tokens / 1000).toFixed(1)} seconds`
    };
  } catch (error) {
    console.error('Error analyzing paper with OpenAI:', error);
    throw new Error(`Failed to analyze paper: ${error.message}`);
  }
};

/**
 * Generates a validation report based on analysis and simulation results
 * @param {Object} paperData - Basic paper information
 * @param {Object} analysisResult - Results from the paper analysis
 * @param {Object} simulationResult - Results from the simulation
 * @returns {Promise<Object>} - Validation report
 */
export const generateValidationReport = async (paperData, analysisResult, simulationResult) => {
  try {
    // Prepare the system prompt for report generation
    const systemPrompt = `
      You are PhysicsAI, an expert system specialized in validating physics research.
      Generate a comprehensive validation report based on the paper analysis and simulation results provided.
      
      Format your response as a JSON object with the following structure:
      {
        "validationStatus": "VERIFIED" or "PARTIAL" or "FAILED",
        "overallConfidence": 85, // numerical value only
        "summary": "detailed summary of validation findings",
        "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"]
      }
    `;

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { 
          role: "user", 
          content: JSON.stringify({
            paperTitle: paperData.title,
            analysisResult,
            simulationResult
          })
        }
      ],
      temperature: 0.3,
      response_format: { type: "json_object" }
    });

    // Parse the response
    const reportResult = JSON.parse(response.choices[0].message.content);
    
    // Add metadata
    return {
      paperTitle: paperData.title,
      analysisDate: new Date().toLocaleDateString(),
      ...reportResult
    };
  } catch (error) {
    console.error('Error generating validation report with OpenAI:', error);
    throw new Error(`Failed to generate validation report: ${error.message}`);
  }
};

