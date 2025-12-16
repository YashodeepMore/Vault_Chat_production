// maskRetriever.js - Mask retrieved messages before sending to LLM and demask responses

import EntityExtractor from "./masking.js";

/**
 * Mask retrieved messages to protect private data before sending to LLM
 * @param {Array} retrievedMessages - Array of retrieved message objects with 'text' property
 * @returns {Object} Object containing masked messages and placeholder map
 *   - masked_messages: Array of masked message strings
 *   - placeholder_map: Object mapping placeholders to actual values (e.g., {"amount_1": "500", "date_1": "05-Nov-2025"})
 *   - original_messages: Original message objects for reference
 */
export function maskRetrievedMessages(retrievedMessages) {
  if (!Array.isArray(retrievedMessages) || retrievedMessages.length === 0) {
    return {
      masked_messages: [],
      placeholder_map: {},
      original_messages: []
    };
  }

  // Extract text from message objects
  const messageTexts = retrievedMessages.map(msg => 
    typeof msg === 'string' ? msg : (msg.text || msg.message || String(msg))
  );

  // Use EntityExtractor to mask messages
  const { masked_messages, placeholder_map } = 
    EntityExtractor.extractEntitiesFromMessages(messageTexts);

  return {
    masked_messages,
    placeholder_map,
    original_messages: retrievedMessages
  };
}

/**
 * Demask LLM response by replacing placeholders with actual values
 * @param {string} llmResponse - The response text from LLM containing placeholders
 * @param {Object} placeholderMap - Map of placeholders to actual values
 * @returns {string} Demasked response with actual values restored
 */
export function demaskResponse(llmResponse, placeholderMap) {
  if (!llmResponse || typeof llmResponse !== 'string') {
    return llmResponse || '';
  }

  if (!placeholderMap || Object.keys(placeholderMap).length === 0) {
    return llmResponse;
  }

  let demasked = llmResponse;

  // Replace placeholders with actual values
  // Placeholders are in format: #amount_1, #date_1, etc.
  for (const [placeholder, actualValue] of Object.entries(placeholderMap)) {
    const placeholderPattern = `#${placeholder}`;
    
    // Replace all occurrences of the placeholder
    // Use word boundaries to avoid partial matches
    const escapedPlaceholder = placeholderPattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escapedPlaceholder, 'g');
    
    demasked = demasked.replace(regex, actualValue);
  }

  return demasked;
}

/**
 * Retrieve and mask messages in one step - ready to send to LLM
 * @param {Function} retrieveFunction - Function that retrieves messages (e.g., retrieveSimilarMessages)
 * @param {string} queryText - Search query text
 * @param {number} k - Number of results to retrieve
 * @returns {Promise<Object>} Object with masked messages and placeholder map
 */
export async function retrieveAndMask(retrieveFunction, queryText, k = 5) {
  // Retrieve messages
  const retrievedMessages = await retrieveFunction(queryText, k);

  // Mask the retrieved messages
  const { masked_messages, placeholder_map, original_messages } = 
    maskRetrievedMessages(retrievedMessages);

  return {
    masked_messages,
    placeholder_map,
    original_messages,
    query: queryText
  };
}

/**
 * Complete pipeline: Retrieve, mask, send to LLM (mock), and demask response
 * @param {Function} retrieveFunction - Function that retrieves messages
 * @param {Function} llmFunction - Function that sends masked messages to LLM and returns response
 * @param {string} queryText - Search query text
 * @param {number} k - Number of results to retrieve
 * @returns {Promise<Object>} Object with original response, demasked response, and context
 */
export async function retrieveMaskDemaskPipeline(
  retrieveFunction,
  llmFunction,
  queryText,
  k = 5
) {
  // Step 1: Retrieve messages
  const retrievedMessages = await retrieveFunction(queryText, k);

  // Step 2: Mask messages
  const { masked_messages, placeholder_map, original_messages } = 
    maskRetrievedMessages(retrievedMessages);

  // Step 3: Send masked messages to LLM
  const maskedResponse = await llmFunction(masked_messages, queryText);

  // Step 4: Demask the LLM response
  const demaskedResponse = demaskResponse(maskedResponse, placeholder_map);

  return {
    query: queryText,
    retrieved_messages: original_messages,
    masked_messages,
    placeholder_map,
    masked_llm_response: maskedResponse,
    demasked_llm_response: demaskedResponse
  };
}

