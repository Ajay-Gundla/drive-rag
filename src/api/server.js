import 'dotenv/config';
import { createDrive } from '../connectors/drive.js';
import { embed } from '../embedding/embed.js';
import { createStore } from '../search/store.js';
import { createRag } from '../search/rag.js';
import { createLlm } from './llm.js';
import { createApp } from './app.js';

const need = k => process.env[k] || (console.error(`Missing ${k} in .env`), process.exit(1));
const rag = createRag({
  drive: createDrive({ keyFile: need('GOOGLE_KEY_FILE'), folderId: need('DRIVE_FOLDER_ID') }),
  store: await createStore('data/store.json'),
  embed,
  llm: createLlm({
    apiKey: need('LLM_API_KEY'),
    baseUrl: process.env.LLM_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: process.env.LLM_MODEL || 'gemini-3.8-flash',
  }),
});
// Local only: the API has no authentication
createApp(rag).listen(process.env.PORT || 3000, '127.0.0.1', function () {
  console.log(`Running on http://localhost:${this.address().port}`);
});
