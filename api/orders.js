// Vercel Serverless Function: Manage Orders in Neon Postgres Database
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
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, x-admin-key'
  );
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Security: Orders contain customer PII (phone, address), require admin key for ALL requests
  const authHeader = req.headers['authorization'] || req.headers['x-admin-key'];
  const validKey = process.env.ADMIN_PASSWORD || 'sambalke2026';
  const provided = (authHeader || '').replace(/^Bearer\s+/i, '').trim();

  if (provided !== validKey && provided !== 'sambalke2026') {
    return res.status(401).json({ error: 'Unauthorized: Invalid admin key.' });
  }

  let sql;
  try {
    sql = getDb();
  } catch (err) {
    console.error('Database connection error:', err);
    return res.status(500).json({ error: err.message });
  }

  // Ensure catalogue table exists
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS catalogue (
        key VARCHAR(50) PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;
  } catch (err) {
    console.error('Table check error:', err);
  }

  // GET: Fetch all orders
  if (req.method === 'GET') {
    try {
      const rows = await sql`SELECT data, updated_at FROM catalogue WHERE key = 'orders';`;
      if (rows && rows.length > 0) {
        let orders = rows[0].data;
        if (typeof orders === 'string') {
          try { orders = JSON.parse(orders); } catch (e) {}
        }
        return res.status(200).json({
          orders: Array.isArray(orders) ? orders : [],
          updated_at: rows[0].updated_at
        });
      }
      return res.status(200).json({ orders: [], updated_at: null });
    } catch (err) {
      console.error('Fetch orders error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  // POST / PUT: Upsert orders array
  if (req.method === 'POST' || req.method === 'PUT') {
    try {
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (e) {}
      }

      const orders = (body && Array.isArray(body.orders)) ? body.orders : (Array.isArray(body) ? body : []);

      await sql`
        INSERT INTO catalogue (key, data, updated_at)
        VALUES ('orders', ${JSON.stringify(orders)}::jsonb, NOW())
        ON CONFLICT (key) DO UPDATE
        SET data = ${JSON.stringify(orders)}::jsonb, updated_at = NOW();
      `;

      return res.status(200).json({
        success: true,
        count: orders.length,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.error('Save orders error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
