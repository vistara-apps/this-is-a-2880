import { supabase } from '../lib/supabase';
import { uploadFileToPinata } from '../lib/pinata';
import { extractTextFromPdf, extractPdfMetadata } from '../utils/pdfUtils';
import { analyzePaper } from '../lib/openai';

/**
 * Upload and analyze a paper
 * @param {File} pdfFile - The PDF file to upload
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - Paper data with analysis
 */
export const uploadAndAnalyzePaper = async (pdfFile, userId) => {
  try {
    // Step 1: Extract text and metadata from PDF
    const [pdfText, pdfMetadata] = await Promise.all([
      extractTextFromPdf(pdfFile),
      extractPdfMetadata(pdfFile)
    ]);
    
    // Step 2: Upload PDF to Pinata
    const pinataResponse = await uploadFileToPinata(
      pdfFile, 
      pdfMetadata.title || pdfFile.name
    );
    
    // Step 3: Analyze paper with OpenAI
    const analysisResult = await analyzePaper(pdfText);
    
    // Step 4: Save paper data to Supabase
    const { data: paperData, error } = await supabase
      .from('papers')
      .insert({
        userId,
        title: pdfMetadata.title || analysisResult.title || pdfFile.name.replace('.pdf', ''),
        url: pinataResponse.url,
        uploadDate: new Date().toISOString(),
        analysisResult
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return {
      ...paperData,
      pdfMetadata
    };
  } catch (error) {
    console.error('Error uploading and analyzing paper:', error);
    throw new Error(`Failed to process paper: ${error.message}`);
  }
};

/**
 * Get a paper by ID
 * @param {string} paperId - Paper ID
 * @returns {Promise<Object>} - Paper data
 */
export const getPaper = async (paperId) => {
  try {
    const { data, error } = await supabase
      .from('papers')
      .select('*')
      .eq('id', paperId)
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error getting paper:', error);
    throw new Error(`Failed to get paper: ${error.message}`);
  }
};

/**
 * Get all papers for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} - List of papers
 */
export const getUserPapers = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('papers')
      .select('*')
      .eq('userId', userId)
      .order('uploadDate', { ascending: false });
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error getting user papers:', error);
    throw new Error(`Failed to get papers: ${error.message}`);
  }
};

/**
 * Delete a paper
 * @param {string} paperId - Paper ID
 * @param {string} userId - User ID (for verification)
 * @returns {Promise<void>}
 */
export const deletePaper = async (paperId, userId) => {
  try {
    // Verify paper belongs to user
    const { data: paper, error: fetchError } = await supabase
      .from('papers')
      .select('userId')
      .eq('id', paperId)
      .single();
    
    if (fetchError) throw fetchError;
    
    if (paper.userId !== userId) {
      throw new Error('Unauthorized: Paper does not belong to this user');
    }
    
    // Delete paper
    const { error } = await supabase
      .from('papers')
      .delete()
      .eq('id', paperId);
    
    if (error) throw error;
    
    // Note: In a production environment, you might want to also delete the file from Pinata
    // This would require storing the IPFS hash and using Pinata's unpin API
  } catch (error) {
    console.error('Error deleting paper:', error);
    throw new Error(`Failed to delete paper: ${error.message}`);
  }
};

/**
 * Update paper metadata
 * @param {string} paperId - Paper ID
 * @param {Object} metadata - Metadata to update
 * @param {string} userId - User ID (for verification)
 * @returns {Promise<Object>} - Updated paper data
 */
export const updatePaperMetadata = async (paperId, metadata, userId) => {
  try {
    // Verify paper belongs to user
    const { data: paper, error: fetchError } = await supabase
      .from('papers')
      .select('userId')
      .eq('id', paperId)
      .single();
    
    if (fetchError) throw fetchError;
    
    if (paper.userId !== userId) {
      throw new Error('Unauthorized: Paper does not belong to this user');
    }
    
    // Update paper
    const { data, error } = await supabase
      .from('papers')
      .update(metadata)
      .eq('id', paperId)
      .select()
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error updating paper metadata:', error);
    throw new Error(`Failed to update paper: ${error.message}`);
  }
};

