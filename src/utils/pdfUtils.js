import * as pdfjs from 'pdfjs-dist';
import { getDocument } from 'pdfjs-dist';

// Set worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

/**
 * Extract text content from a PDF file
 * @param {File|Blob} pdfFile - The PDF file to process
 * @returns {Promise<string>} - Extracted text content
 */
export const extractTextFromPdf = async (pdfFile) => {
  try {
    // Convert file to ArrayBuffer
    const arrayBuffer = await pdfFile.arrayBuffer();
    
    // Load the PDF document
    const loadingTask = getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    // Get total number of pages
    const numPages = pdf.numPages;
    let fullText = '';
    
    // Extract text from each page
    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      // Concatenate text items with proper spacing
      const pageText = textContent.items
        .map(item => item.str)
        .join(' ');
      
      fullText += pageText + '\n\n';
    }
    
    return fullText;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
};

/**
 * Extract metadata from a PDF file
 * @param {File|Blob} pdfFile - The PDF file to process
 * @returns {Promise<Object>} - Extracted metadata
 */
export const extractPdfMetadata = async (pdfFile) => {
  try {
    // Convert file to ArrayBuffer
    const arrayBuffer = await pdfFile.arrayBuffer();
    
    // Load the PDF document
    const loadingTask = getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    // Get metadata
    const metadata = await pdf.getMetadata();
    
    return {
      title: metadata.info?.Title || pdfFile.name.replace('.pdf', ''),
      author: metadata.info?.Author || 'Unknown',
      subject: metadata.info?.Subject || '',
      keywords: metadata.info?.Keywords || '',
      creator: metadata.info?.Creator || '',
      producer: metadata.info?.Producer || '',
      creationDate: metadata.info?.CreationDate || '',
      modificationDate: metadata.info?.ModDate || '',
      pageCount: pdf.numPages,
    };
  } catch (error) {
    console.error('Error extracting PDF metadata:', error);
    throw new Error(`Failed to extract PDF metadata: ${error.message}`);
  }
};

/**
 * Validate if a file is a valid PDF
 * @param {File} file - The file to validate
 * @returns {Promise<boolean>} - Whether the file is a valid PDF
 */
export const validatePdfFile = async (file) => {
  // Check file type
  if (file.type !== 'application/pdf') {
    return false;
  }
  
  try {
    // Try to read the first page to validate it's a proper PDF
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    await pdf.getPage(1);
    
    return true;
  } catch (error) {
    console.error('PDF validation failed:', error);
    return false;
  }
};

/**
 * Get a preview of the first page of a PDF
 * @param {File|Blob} pdfFile - The PDF file
 * @param {number} maxLength - Maximum length of preview text
 * @returns {Promise<string>} - Preview text
 */
export const getPdfPreview = async (pdfFile, maxLength = 500) => {
  try {
    // Convert file to ArrayBuffer
    const arrayBuffer = await pdfFile.arrayBuffer();
    
    // Load the PDF document
    const loadingTask = getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    // Get first page
    const page = await pdf.getPage(1);
    const textContent = await page.getTextContent();
    
    // Extract text
    const pageText = textContent.items
      .map(item => item.str)
      .join(' ');
    
    // Truncate if needed
    return pageText.length > maxLength
      ? pageText.substring(0, maxLength) + '...'
      : pageText;
  } catch (error) {
    console.error('Error getting PDF preview:', error);
    throw new Error(`Failed to get PDF preview: ${error.message}`);
  }
};

