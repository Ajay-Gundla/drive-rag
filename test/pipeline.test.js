import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs/promises';
import os from 'node:os';
import { createStore } from '../src/search/store.js';
import { createRag } from '../src/search/rag.js';
import { createApp } from '../src/api/app.js';
import { chunkText } from '../src/processing/chunk.js';

// Drive, embeddings and LLM are stand-ins; chunking, FAISS, sync and API are real
test('sync, incremental sync, ask, filter, delete', async () => {
  let files = ['refund', 'leave'].map(n => ({ id: n, name: `${n}-policy.txt`, mimeType: 'text/plain', modifiedTime: '1' }));
  const drive = { list: async () => files, download: f => fs.readFile(`samples/${f.name}`) };
  const embed = async texts => texts.map(t => /refund/i.test(t) ? [1, 0] : [0, 1]);
  const dir = await fs.mkdtemp(os.tmpdir() + '/rag-');
  const rag = createRag({ drive, embed, store: await createStore(dir + '/s.json'), llm: async () => 'ok' });
  const server = createApp(rag).listen(0);
  const post = async (p, body) => (await fetch(`http://localhost:${server.address().port}${p}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();

  assert.equal((await post('/sync-drive', {})).added.length, 2);
  assert.equal((await post('/sync-drive', {})).unchanged, 2);
  assert.equal((await post('/ask', { query: 'refund?', top_k: 1 })).sources[0], 'refund-policy.txt');
  assert.deepEqual((await post('/ask', { query: 'refund?', file_name: 'leave-policy.txt' })).sources, ['leave-policy.txt']);
  assert.ok((await post('/ask', {})).error);
  files = files.slice(1);
  assert.deepEqual((await post('/sync-drive', {})).removed, ['refund-policy.txt']);
  assert.ok(chunkText('word. '.repeat(1000)).every(c => c.split(' ').length <= 180));
  server.close();
});
