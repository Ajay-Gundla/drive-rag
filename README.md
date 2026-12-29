# Drive RAG

Ask questions over PDFs, Google Docs and text files in a Google Drive folder.

## Setup
Needs Node.js 20+.
1. In Google Cloud, enable the Drive API, create a service account and download its JSON key as `service-account.json`.
2. Share a Drive folder with the service account email (Viewer).
3. Copy `.env.example` to `.env`; set `DRIVE_FOLDER_ID` and `LLM_API_KEY` (Gemini key).
4. `npm install`, then `npm start`.

## API
    curl -X POST http://localhost:3000/sync-drive
    curl -X POST http://localhost:3000/ask -H "Content-Type: application/json" -d '{"query":"What is our refund policy?"}'

`/ask` also accepts `file_name` (metadata filter) and `top_k`.

## Architecture
Drive (`connectors/`) → parse and chunk (`processing/`) → all-MiniLM-L6-v2 (`embedding/`) → FAISS (`search/`) → LLM (`api/`).

- Chunks: up to 180 words, 35 overlap, ending on sentences where possible.
- Incremental sync: only new or changed files are re-processed; deleted files are removed.
- Answers are cached until the next sync.
- Storage is a JSON file, with the FAISS index rebuilt from it in memory.

## Limits
No subfolders, no OCR for scanned PDFs, no API authentication (listens on localhost only).

## Sample queries and outputs
First sync of a newly added file:

    {"added":["compliance-policy.pdf"],"updated":[],"removed":[],"unchanged":3,"failed":[]}

**What is our refund policy?**

    {"answer":"Customers may request a full refund within 14 days of purchase. Refunds are processed within 7 business days. Opened software licences are not refundable.","sources":["refund-policy.txt"]}

**How soon must a data breach be reported?**

    {"answer":"Any suspected data breach must be reported to the compliance team within 24 hours of discovery.","sources":["compliance-policy.pdf"]}

**When should a ticket be escalated?**

    {"answer":"Escalate a ticket to a team lead if it is not resolved within 2 days.","sources":["support-sop"]}

## Tests
`npm test` (uses stand-ins for Drive, embeddings and the LLM).
