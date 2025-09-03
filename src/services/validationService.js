import { supabase } from '../lib/supabase';
import { runSimulation } from '../lib/simulationEngine';
import { generateValidationReport } from '../lib/openai';
import { uploadJsonToPinata } from '../lib/pinata';

/**
 * Run a validation simulation for a paper
 * @param {string} paperId - Paper ID
 * @param {Object} simulationConfig - Simulation configuration
 * @returns {Promise<Object>} - Simulation results
 */
export const runValidationSimulation = async (paperId, simulationConfig) => {
  try {
    // Get paper data
    const { data: paper, error: paperError } = await supabase
      .from('papers')
      .select('*')
      .eq('id', paperId)
      .single();
    
    if (paperError) throw paperError;
    
    // Run simulation
    const simulationResult = await runSimulation(simulationConfig, paper.analysisResult);
    
    // Create validation run record
    const { data: validationRun, error: validationError } = await supabase
      .from('validation_runs')
      .insert({
        paperId,
        simulationParameters: simulationConfig,
        simulationResult,
        status: 'COMPLETED',
        runDate: new Date().toISOString()
      })
      .select()
      .single();
    
    if (validationError) throw validationError;
    
    return {
      ...validationRun,
      paper
    };
  } catch (error) {
    console.error('Error running validation simulation:', error);
    throw new Error(`Validation simulation failed: ${error.message}`);
  }
};

/**
 * Generate a validation report
 * @param {string} validationRunId - Validation run ID
 * @returns {Promise<Object>} - Validation report
 */
export const generateValidationReportForRun = async (validationRunId) => {
  try {
    // Get validation run data
    const { data: validationRun, error: runError } = await supabase
      .from('validation_runs')
      .select('*, papers(*)')
      .eq('id', validationRunId)
      .single();
    
    if (runError) throw runError;
    
    // Generate report
    const report = await generateValidationReport(
      validationRun.papers,
      validationRun.papers.analysisResult,
      validationRun.simulationResult
    );
    
    // Upload report to Pinata
    const pinataResponse = await uploadJsonToPinata(
      report,
      `Validation_Report_${validationRun.papers.title}_${new Date().toISOString()}`
    );
    
    // Update validation run with report URL
    const { data: updatedRun, error: updateError } = await supabase
      .from('validation_runs')
      .update({
        reportUrl: pinataResponse.url
      })
      .eq('id', validationRunId)
      .select()
      .single();
    
    if (updateError) throw updateError;
    
    return {
      ...updatedRun,
      report
    };
  } catch (error) {
    console.error('Error generating validation report:', error);
    throw new Error(`Report generation failed: ${error.message}`);
  }
};

/**
 * Get all validation runs for a paper
 * @param {string} paperId - Paper ID
 * @returns {Promise<Array>} - List of validation runs
 */
export const getPaperValidationRuns = async (paperId) => {
  try {
    const { data, error } = await supabase
      .from('validation_runs')
      .select('*')
      .eq('paperId', paperId)
      .order('runDate', { ascending: false });
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error getting validation runs:', error);
    throw new Error(`Failed to get validation runs: ${error.message}`);
  }
};

/**
 * Get a validation run by ID
 * @param {string} runId - Validation run ID
 * @returns {Promise<Object>} - Validation run data
 */
export const getValidationRun = async (runId) => {
  try {
    const { data, error } = await supabase
      .from('validation_runs')
      .select('*, papers(*)')
      .eq('id', runId)
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error getting validation run:', error);
    throw new Error(`Failed to get validation run: ${error.message}`);
  }
};

/**
 * Delete a validation run
 * @param {string} runId - Validation run ID
 * @param {string} userId - User ID (for verification)
 * @returns {Promise<void>}
 */
export const deleteValidationRun = async (runId, userId) => {
  try {
    // Verify run belongs to user's paper
    const { data: run, error: fetchError } = await supabase
      .from('validation_runs')
      .select('papers(userId)')
      .eq('id', runId)
      .single();
    
    if (fetchError) throw fetchError;
    
    if (run.papers.userId !== userId) {
      throw new Error('Unauthorized: Validation run does not belong to this user');
    }
    
    // Delete run
    const { error } = await supabase
      .from('validation_runs')
      .delete()
      .eq('id', runId);
    
    if (error) throw error;
    
    // Note: In a production environment, you might want to also delete the report from Pinata
  } catch (error) {
    console.error('Error deleting validation run:', error);
    throw new Error(`Failed to delete validation run: ${error.message}`);
  }
};

