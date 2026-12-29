import { google } from 'googleapis';

const DOC = 'application/vnd.google-apps.document';
const TYPES = [DOC, 'application/pdf', 'text/plain'];

export function createDrive({ keyFile, folderId }) {
  const auth = new google.auth.GoogleAuth({ keyFile, scopes: ['https://www.googleapis.com/auth/drive.readonly'] });
  const api = google.drive({ version: 'v3', auth });
  return {
    // Lists supported files directly inside the shared folder (not subfolders)
    async list() {
      const files = [];
      let pageToken;
      do {
        const { data } = await api.files.list({
          q: `'${folderId}' in parents and trashed=false and (${TYPES.map(t => `mimeType='${t}'`).join(' or ')})`,
          fields: 'nextPageToken, files(id,name,mimeType,modifiedTime)',
          pageSize: 100, pageToken, supportsAllDrives: true, includeItemsFromAllDrives: true,
        });
        files.push(...data.files);
        pageToken = data.nextPageToken;
      } while (pageToken);
      return files;
    },
    async download(file) {
      const res = file.mimeType === DOC
        ? await api.files.export({ fileId: file.id, mimeType: 'text/plain' }, { responseType: 'arraybuffer' })
        : await api.files.get({ fileId: file.id, alt: 'media', supportsAllDrives: true }, { responseType: 'arraybuffer' });
      return Buffer.from(res.data);
    },
  };
}
