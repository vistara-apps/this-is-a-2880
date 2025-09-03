import axios from 'axios';

// Initialize Pinata client
const pinataApiKey = import.meta.env.VITE_PINATA_API_KEY;
const pinataSecretApiKey = import.meta.env.VITE_PINATA_SECRET_API_KEY;

if (!pinataApiKey || !pinataSecretApiKey) {
  console.error('Missing Pinata API keys. Please check your .env file.');
}

// Base configuration for Pinata API requests
const pinataConfig = {
  headers: {
    'pinata_api_key': pinataApiKey,
    'pinata_secret_api_key': pinataSecretApiKey,
  }
};

/**
 * Upload a file to IPFS via Pinata
 * @param {File} file - The file to upload
 * @param {string} name - Name for the file
 * @returns {Promise<Object>} - IPFS hash and other metadata
 */
export const uploadFileToPinata = async (file, name) => {
  try {
    // Create form data for the file upload
    const formData = new FormData();
    formData.append('file', file);
    
    // Add metadata
    const metadata = JSON.stringify({
      name,
      keyvalues: {
        type: 'physics_paper',
        uploadDate: new Date().toISOString(),
      }
    });
    formData.append('pinataMetadata', metadata);
    
    // Add options for pinning
    const options = JSON.stringify({
      cidVersion: 0,
    });
    formData.append('pinataOptions', options);
    
    // Upload to Pinata
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        headers: {
          ...pinataConfig.headers,
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    
    // Return IPFS hash and gateway URL
    return {
      ipfsHash: response.data.IpfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
      name,
      size: file.size,
      timestamp: response.data.Timestamp,
    };
  } catch (error) {
    console.error('Error uploading file to Pinata:', error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

/**
 * Upload JSON data to IPFS via Pinata
 * @param {Object} jsonData - The JSON data to upload
 * @param {string} name - Name for the data
 * @returns {Promise<Object>} - IPFS hash and other metadata
 */
export const uploadJsonToPinata = async (jsonData, name) => {
  try {
    // Prepare the request body
    const body = {
      pinataContent: jsonData,
      pinataMetadata: {
        name,
        keyvalues: {
          type: 'validation_report',
          createdAt: new Date().toISOString(),
        }
      },
      pinataOptions: {
        cidVersion: 0,
      }
    };
    
    // Upload to Pinata
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      body,
      pinataConfig
    );
    
    // Return IPFS hash and gateway URL
    return {
      ipfsHash: response.data.IpfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
      name,
      timestamp: response.data.Timestamp,
    };
  } catch (error) {
    console.error('Error uploading JSON to Pinata:', error);
    throw new Error(`Failed to upload JSON data: ${error.message}`);
  }
};

/**
 * Retrieve a file from IPFS via Pinata gateway
 * @param {string} ipfsHash - The IPFS hash of the file
 * @returns {Promise<Object>} - File data
 */
export const getFileFromPinata = async (ipfsHash) => {
  try {
    const response = await axios.get(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`);
    return response.data;
  } catch (error) {
    console.error('Error retrieving file from Pinata:', error);
    throw new Error(`Failed to retrieve file: ${error.message}`);
  }
};

