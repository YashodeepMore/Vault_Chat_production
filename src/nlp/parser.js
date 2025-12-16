export function extractKeywords(text) {
  return text
    .toLowerCase()
    .match(/\b[a-z]+\b/g) || [];
}
