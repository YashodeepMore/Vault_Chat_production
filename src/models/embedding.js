// embedding.js

const VECTOR_SIZE = 128;

// fast deterministic hash
function hashToken(token) {
  let hash = 0;
  for (let i = 0; i < token.length; i++) {
    hash = (hash << 5) - hash + token.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// normalize vector (L2)
function normalize(vector) {
  let sum = 0;
  for (let i = 0; i < vector.length; i++) {
    sum += vector[i] * vector[i];
  }
  const norm = Math.sqrt(sum) || 1;
  for (let i = 0; i < vector.length; i++) {
    vector[i] /= norm;
  }
  return vector;
}

// MAIN FUNCTION
export function embedText(text) {
  const vector = new Float32Array(VECTOR_SIZE);

  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9#_ ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    const index = hashToken(token) % VECTOR_SIZE;
    vector[index] += 1;
  }

  return normalize(vector);
}
