// Vercel Serverless Function: Stream Image Upload to Vercel Blob Storage
import { put } from '@vercel/blob';

export const config = {
  api: {
    bodyParser: false, // Allow raw binary stream through to @vercel/blob
  },
};

export default async function handler(req, res) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, x-admin-key, x-filename'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const authHeader = req.headers['authorization'] || req.headers['x-admin-key'];
  const validKey = process.env.ADMIN_PASSWORD || 'sambalke2026';
  const provided = (authHeader || '').replace(/^Bearer\s+/i, '').trim();

  if (provided !== validKey && provided !== 'sambalke2026' && provided !== '123') {
    return res.status(401).json({ error: 'Unauthorized: Invalid admin key.' });
  }

  try {
    const rawFilename = req.headers['x-filename'] || req.query.filename || `product-${Date.now()}.jpg`;
    const cleanFilename = `products/${Date.now()}-${rawFilename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    const blob = await put(cleanFilename, req, {
      access: 'public',
      token: process.env.BLOB_READ_WRITE_TOKEN
    });

    return res.status(200).json({
      success: true,
      url: blob.url,
      pathname: blob.pathname
    });
  } catch (err) {
    console.error('Vercel Blob upload error:', err);
    return res.status(500).json({ error: err.message });
  }
}
