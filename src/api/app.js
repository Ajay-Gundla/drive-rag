import express from 'express';

export function createApp(rag) {
  const app = express();
  app.use(express.json());
  const route = fn => (req, res) => fn(req, res).catch(e => {
    console.error(e);
    res.status(500).json({ error: e.message });
  });
  app.post('/sync-drive', route(async (req, res) => res.json(await rag.sync())));
  app.post('/ask', route(async (req, res) => {
    const { query, file_name, top_k = 5 } = req.body || {};
    if (typeof query !== 'string' || !query.trim()) return res.status(400).json({ error: 'query is required' });
    if (!Number.isInteger(top_k) || top_k < 1 || top_k > 20) return res.status(400).json({ error: 'top_k must be 1-20' });
    res.json(await rag.ask(query, { fileName: file_name, topK: top_k }));
  }));
  return app;
}
