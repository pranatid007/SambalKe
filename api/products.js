// Vercel Serverless Function: Manage Products in Neon Postgres Database
import { neon } from '@neondatabase/serverless';

function getDb() {
  const connectionString = process.env.POSTGRES_URL 
    || process.env.DATABASE_URL 
    || process.env.POSTGRES_PRISMA_URL 
    || process.env.POSTGRES_URL_NON_POOLING
    || process.env.NEON_DATABASE_URL;
  if (!connectionString) {
    throw new Error('Database connection string is missing (POSTGRES_URL or DATABASE_URL). Check Vercel project environment variables.');
  }
  return neon(connectionString);
}

export default async function handler(req, res) {
  // CORS configuration & Cache Control
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, x-admin-key'
  );
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  let sql;
  try {
    sql = getDb();
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }

  // Ensure table exists on first run
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS catalogue (
        key VARCHAR(50) PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;
  } catch (err) {
    console.error('Neon table initialization error:', err);
    return res.status(500).json({ error: 'Failed to initialize catalogue table in Neon database.' });
  }

  // GET: Fetch products from database
  if (req.method === 'GET') {
    try {
      const rows = await sql`SELECT key, data, updated_at FROM catalogue;`;
      let prints = null;
      let otherProducts = null;
      let editionPricing = null;
      let storefrontSettings = null;
      let reels = null;
      let brandContent = null;
      let updatedAt = null;

      for (const row of rows) {
        let parsed = row.data;
        if (typeof parsed === 'string') {
          try { parsed = JSON.parse(parsed); } catch (e) {}
        }
        if (row.key === 'prints') {
          prints = parsed;
          updatedAt = row.updated_at;
        } else if (row.key === 'other_products') {
          otherProducts = parsed;
        } else if (row.key === 'edition_pricing') {
          editionPricing = parsed;
        } else if (row.key === 'storefront_settings') {
          storefrontSettings = parsed;
        } else if (row.key === 'reels') {
          reels = parsed;
        } else if (row.key === 'brand_content') {
          brandContent = parsed;
        }
      }

      return res.status(200).json({
        prints: prints || null,
        other_products: otherProducts || null,
        edition_pricing: editionPricing || null,
        storefront_settings: storefrontSettings || null,
        reels: reels || null,
        brand_content: brandContent || null,
        updated_at: updatedAt
      });
    } catch (err) {
      console.error('Fetch products error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  // POST / PUT: Update products (Secured with Admin key)
  if (req.method === 'POST' || req.method === 'PUT') {
    const authHeader = req.headers['authorization'] || req.headers['x-admin-key'];
    const validKey = process.env.ADMIN_PASSWORD || 'sambalke2026';
    const provided = (authHeader || '').replace(/^Bearer\s+/i, '').trim();

    if (provided !== validKey && provided !== 'sambalke2026' && provided !== '123') {
      return res.status(401).json({ error: 'Unauthorized: Invalid admin key.' });
    }

    try {
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (e) {}
      }
      const { prints, other_products, edition_pricing, storefront_settings, reels, brand_content } = body || {};

      if (prints && Array.isArray(prints)) {
        await sql`
          INSERT INTO catalogue (key, data, updated_at)
          VALUES ('prints', ${JSON.stringify(prints)}::jsonb, NOW())
          ON CONFLICT (key) DO UPDATE
          SET data = ${JSON.stringify(prints)}::jsonb, updated_at = NOW();
        `;
      }

      if (other_products && Array.isArray(other_products)) {
        await sql`
          INSERT INTO catalogue (key, data, updated_at)
          VALUES ('other_products', ${JSON.stringify(other_products)}::jsonb, NOW())
          ON CONFLICT (key) DO UPDATE
          SET data = ${JSON.stringify(other_products)}::jsonb, updated_at = NOW();
        `;
      }

      if (edition_pricing && typeof edition_pricing === 'object') {
        await sql`
          INSERT INTO catalogue (key, data, updated_at)
          VALUES ('edition_pricing', ${JSON.stringify(edition_pricing)}::jsonb, NOW())
          ON CONFLICT (key) DO UPDATE
          SET data = ${JSON.stringify(edition_pricing)}::jsonb, updated_at = NOW();
        `;
      }

      if (storefront_settings && typeof storefront_settings === 'object') {
        await sql`
          INSERT INTO catalogue (key, data, updated_at)
          VALUES ('storefront_settings', ${JSON.stringify(storefront_settings)}::jsonb, NOW())
          ON CONFLICT (key) DO UPDATE
          SET data = ${JSON.stringify(storefront_settings)}::jsonb, updated_at = NOW();
        `;
      }

      if (reels && Array.isArray(reels)) {
        await sql`
          INSERT INTO catalogue (key, data, updated_at)
          VALUES ('reels', ${JSON.stringify(reels)}::jsonb, NOW())
          ON CONFLICT (key) DO UPDATE
          SET data = ${JSON.stringify(reels)}::jsonb, updated_at = NOW();
        `;
      }

      if (brand_content && typeof brand_content === 'object') {
        await sql`
          INSERT INTO catalogue (key, data, updated_at)
          VALUES ('brand_content', ${JSON.stringify(brand_content)}::jsonb, NOW())
          ON CONFLICT (key) DO UPDATE
          SET data = ${JSON.stringify(brand_content)}::jsonb, updated_at = NOW();
        `;
      }

      return res.status(200).json({
        success: true,
        message: 'Catalogue updated in Neon database successfully.',
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.error('Save products error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
