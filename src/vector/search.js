import { cosineSimilarity } from "./cosine.js";

/**
 * Perform cosine similarity search on a query vector against a list of documents with vectors
 * @param {Array|Float32Array} queryVector - The query embedding vector
 * @param {Array} docs - Array of documents, each with a 'vector' property (Array or Float32Array)
 * @param {number} k - Number of top results to return
 * @returns {Array} Top k documents sorted by similarity score (descending)
 */
export function search(queryVector, docs, k = 1) {
  if (!queryVector || queryVector.length === 0) {
    throw new Error("Query vector is required");
  }

  if (!docs || docs.length === 0) {
    return [];
  }

  // Convert query vector to array if needed
  const queryVec = Array.isArray(queryVector) ? queryVector : Array.from(queryVector);

  return docs
    .map(doc => {
      // Parse embedding if it's a JSON string
      let docVector = doc.vector || doc.embedding;
      if (typeof docVector === 'string') {
        docVector = JSON.parse(docVector);
      }
      // Convert to array if needed
      const docVec = Array.isArray(docVector) ? docVector : Array.from(docVector);

      // Calculate cosine similarity
      const score = cosineSimilarity(queryVec, docVec);

      return {
        ...doc,
        score: score,
        vector: docVec // Keep the vector for reference
      };
    })
    .filter(result => !isNaN(result.score)) // Filter out invalid scores
    .sort((a, b) => b.score - a.score) // Sort by score descending
    .slice(0, k); // Return top k
}
