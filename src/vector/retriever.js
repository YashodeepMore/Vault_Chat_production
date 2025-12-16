// retriever.js - Semantic search retriever using SQLite and cosine similarity

import { embedText } from "../models/embedding.js";
import { search } from "./search.js";
import { getAllMessages, initDatabase } from "../storage/sqlite.js";

/**
 * Retrieve top k similar messages from SQLite database based on semantic similarity
 * @param {string} queryText - The search query text
 * @param {number} k - Number of top results to return (default: 5)
 * @returns {Promise<Array>} Array of top k messages with similarity scores
 */
export async function retrieveSimilarMessages(queryText, k = 5) {
  if (!queryText || typeof queryText !== 'string' || queryText.trim().length === 0) {
    throw new Error("Query text is required");
  }

  // Initialize database if not already initialized
  await initDatabase();

  // 1. Generate embedding for the query text
  const queryEmbedding = embedText(queryText);

  // 2. Load all messages with embeddings from SQLite
  const allMessages = await getAllMessages();

  if (!allMessages || allMessages.length === 0) {
    return [];
  }

  // 3. Prepare documents with vectors for search
  const docsWithVectors = allMessages
    .filter(msg => msg.embedding) // Only include messages with embeddings
    .map(msg => ({
      id: msg.id,
      text: msg.text,
      created_at: msg.created_at,
      vector: msg.embedding, // This is a JSON string, will be parsed in search()
      embedding: msg.embedding
    }));

  if (docsWithVectors.length === 0) {
    return [];
  }

  // 4. Perform semantic search using cosine similarity
  const results = search(queryEmbedding, docsWithVectors, k);

  // 5. Return results with formatted output
  return results.map(result => ({
    id: result.id,
    text: result.text,
    score: result.score,
    created_at: result.created_at
  }));
}

/**
 * Retrieve top k similar messages with metadata
 * @param {string} queryText - The search query text
 * @param {number} k - Number of top results to return (default: 5)
 * @param {Function} getMetadata - Optional function to get metadata by message ID
 * @returns {Promise<Array>} Array of top k messages with scores and optional metadata
 */
export async function retrieveWithMetadata(queryText, k = 5, getMetadata = null) {
  const results = await retrieveSimilarMessages(queryText, k);

  if (!getMetadata || typeof getMetadata !== 'function') {
    return results;
  }

  // Add metadata to each result
  const resultsWithMetadata = await Promise.all(
    results.map(async (result) => {
      try {
        const metadata = await getMetadata(result.id);
        return {
          ...result,
          metadata: metadata || null
        };
      } catch (error) {
        return {
          ...result,
          metadata: null
        };
      }
    })
  );

  return resultsWithMetadata;
}

/**
 * Retrieve messages and mask them for safe LLM processing
 * @param {string} queryText - The search query text
 * @param {number} k - Number of top results to return (default: 5)
 * @returns {Promise<Object>} Object with masked messages and placeholder map
 */
export async function retrieveAndMaskForLLM(queryText, k = 5) {
  const { maskRetrievedMessages } = await import("../masking/maskRetriever.js");
  
  // Retrieve messages
  const retrievedMessages = await retrieveSimilarMessages(queryText, k);
  
  // Mask the messages
  const { masked_messages, placeholder_map, original_messages } = 
    maskRetrievedMessages(retrievedMessages);
  
  return {
    masked_messages,
    placeholder_map,
    original_messages,
    query: queryText
  };
}

