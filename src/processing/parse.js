import { extractText as readPdf, getDocumentProxy } from 'unpdf';

export async function extractText(buffer, mimeType) {
  let raw;
  if (mimeType === 'application/pdf') {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    raw = (await readPdf(pdf, { mergePages: false })).text.join('\n\n');
  } else raw = buffer.toString('utf8');
  return clean(raw);
}

export const clean = text => text
  .replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  .replace(/(\w)-\n(\w)/g, '$1$2')
  .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n')
  .replace(/\n{3,}/g, '\n\n').trim();
