// Local SentenceTransformers model (all-MiniLM-L6-v2): no API key, downloads once on first use.
let model;
export async function embed(texts, batchSize = 16) {
  if (!model) {
    const { pipeline } = await import('@huggingface/transformers');
    model = pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  const run = await model;
  const out = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const t = await run(texts.slice(i, i + batchSize), { pooling: 'mean', normalize: true });
    out.push(...t.tolist());
  }
  return out;
}
