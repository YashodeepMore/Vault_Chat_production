import { cosineSimilarity } from "./cosine";

export function search(query, docs, k = 1) {
  // fake query vector (for now)
  const queryVector = [0.2, 0.1, 0.9];

  return docs
    .map(d => ({
      ...d,
      score: cosineSimilarity(queryVector, d.vector)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
