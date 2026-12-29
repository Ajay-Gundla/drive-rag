// Word-based sliding window that prefers to end on a sentence or line.
// 180 words keeps a chunk within the embedding model's 256-token limit for typical English.
export function chunkText(text, size = 180, overlap = 35) {
  const words = text.match(/\S+\s*/g) || [];
  const chunks = [];
  for (let start = 0; start < words.length;) {
    let end = Math.min(start + size, words.length);
    if (end < words.length) {
      for (let i = end; i > start + size / 2; i--) {
        if (/([.!?]\s*|\n\s*)$/.test(words[i - 1])) { end = i; break; }
      }
    }
    chunks.push(words.slice(start, end).join('').trim());
    if (end === words.length) break;
    start = Math.max(end - overlap, start + 1);
  }
  return chunks;
}
