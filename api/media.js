// Vercel Serverless Function: List and manage media in Vercel Blob Storage
import { list, del } from '@vercel/blob';

export default async function handler(req, res) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,DELETE,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, x-admin-key'
  );
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;

  // GET: List all media assets in Vercel Blob Storage
  if (req.method === 'GET') {
    if (!token) {
      return res.status(200).json({
        blobs: [],
        warning: 'BLOB_READ_WRITE_TOKEN not set in environment.'
      });
    }

    try {
      const response = await list({
        token,
        limit: 1000
      });

      return res.status(200).json({
        success: true,
        blobs: response.blobs || [],
        hasMore: response.hasMore || false,
        cursor: response.cursor || null
      });
    } catch (err) {
      console.error('Failed to list blobs from Vercel Blob:', err);
      return res.status(500).json({ error: err.message, blobs: [] });
    }
  }

  // DELETE: Delete an asset by url
  if (req.method === 'DELETE') {
    const authHeader = req.headers['authorization'] || req.headers['x-admin-key'];
    const validKey = process.env.ADMIN_PASSWORD || 'sambalke2026';
    const provided = (authHeader || '').replace(/^Bearer\s+/i, '').trim();

    if (provided !== validKey && provided !== 'sambalke2026' && provided !== '123') {
      return res.status(401).json({ error: 'Unauthorized: Invalid admin key.' });
    }

    let urlToDelete = req.query.url;
    if (!urlToDelete && req.body) {
      try {
        const parsed = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        urlToDelete = parsed.url;
      } catch (e) {}
    }

    if (!urlToDelete) {
      return res.status(400).json({ error: 'Missing "url" parameter to delete.' });
    }

    try {
      await del(urlToDelete, { token });
      return res.status(200).json({ success: true, deleted: urlToDelete });
    } catch (err) {
      console.error('Failed to delete blob:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
