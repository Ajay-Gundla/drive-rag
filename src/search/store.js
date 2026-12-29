import fs from 'node:fs/promises';
import path from 'node:path';
import faiss from 'faiss-node';

export async function createStore(file) {
  let docs = {};
  try { docs = JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
  let index, rows = [];

  function rebuild() {
    rows = Object.values(docs).flatMap(d => d.chunks);
    index = rows.length ? new faiss.IndexFlatIP(rows[0].embedding.length) : null;
    if (index) index.add(rows.flatMap(r => r.embedding));
  }
  rebuild();

  return {
    get: id => docs[id],
    ids: () => Object.keys(docs),
    set(id, doc) { docs[id] = doc; },
    remove(id) { delete docs[id]; },
    async save() {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file + '.tmp', JSON.stringify(docs));
      await fs.rename(file + '.tmp', file);
      rebuild();
    },
    search(vector, k = 5, fileName) {
      if (!index) return [];
      // With a filter, rank everything first so matching chunks are not cut off
      const n = fileName ? rows.length : Math.min(k, rows.length);
      const { labels, distances } = index.search(vector, n);
      return labels.map((l, i) => ({ ...rows[l], score: distances[i] }))
        .filter(r => !fileName || r.metadata.file_name === fileName)
        .slice(0, k);
    },
  };
}
