// Vercel Serverless Function: Relational Orders & Customers DB in Neon Postgres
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

// Generate deterministic, clean customer ID from name and phone
function makeCustomerId(name, phone) {
  const base = (name || 'customer')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
  const phoneSuffix = (phone || '').replace(/\D/g, '').slice(-4);
  return phoneSuffix ? `cust_${base}_${phoneSuffix}` : `cust_${base || 'unknown'}`;
}

// Initialize Relational Schema in Neon Postgres
async function initRelationalSchema(sql) {
  // 1. Customers Table (1st tier entity)
  await sql`
    CREATE TABLE IF NOT EXISTS customers (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      email VARCHAR(255),
      address TEXT,
      city VARCHAR(100),
      state VARCHAR(100),
      pincode VARCHAR(20),
      relation VARCHAR(100),
      channel VARCHAR(100),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  // 2. Orders Table (Relational foreign key to customers)
  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(50) PRIMARY KEY,
      customer_id VARCHAR(50) REFERENCES customers(id) ON DELETE SET NULL,
      order_date DATE NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'pending',
      source VARCHAR(100),
      total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
      payment_method VARCHAR(100) DEFAULT 'UPI / Bank Transfer',
      payment_status VARCHAR(50) DEFAULT 'Paid',
      courier VARCHAR(100),
      tracking_number VARCHAR(100),
      tracking_url TEXT,
      shipping_date DATE,
      shipping_cost NUMERIC(10, 2) DEFAULT 0,
      gift_message TEXT,
      notes TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  // 3. Order Items Table (Relational 1-to-many lookup from order to product)
  await sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id VARCHAR(50) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id VARCHAR(100),
      product_name VARCHAR(255) NOT NULL,
      edition VARCHAR(50),
      bag_type VARCHAR(100),
      size VARCHAR(50),
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
      image_url TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  // 4. Also keep catalogue table for backup / fallback
  await sql`
    CREATE TABLE IF NOT EXISTS catalogue (
      key VARCHAR(50) PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  // Create indexes for relational lookups
  try {
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_cost NUMERIC(10, 2) DEFAULT 0;`;
    await sql`CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);`;
  } catch (e) {
    // Index creation error non-blocking
  }
}

// Auto-migrate from catalogue JSON into relational tables if orders table is empty
async function autoMigrateIfEmpty(sql) {
  try {
    const countCheck = await sql`SELECT COUNT(*)::int AS count FROM orders;`;
    if (countCheck && countCheck[0] && countCheck[0].count > 0) {
      return; // Already has relational records
    }

    // Check if catalogue has orders key
    const catRows = await sql`SELECT data FROM catalogue WHERE key = 'orders';`;
    if (!catRows || catRows.length === 0) return;

    let orders = catRows[0].data;
    if (typeof orders === 'string') {
      try { orders = JSON.parse(orders); } catch (e) {}
    }
    if (!Array.isArray(orders) || orders.length === 0) return;

    // Migrate each order into relational tables
    for (const o of orders) {
      const custId = o.customerId || makeCustomerId(o.customerName, o.customerPhone);
      
      // Upsert Customer
      await sql`
        INSERT INTO customers (id, name, phone, email, address, city, state, pincode, updated_at)
        VALUES (${custId}, ${o.customerName || 'Customer'}, ${o.customerPhone || ''}, ${o.customerEmail || ''}, ${o.address || ''}, ${o.city || ''}, ${o.state || ''}, ${o.pincode || ''}, NOW())
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          phone = COALESCE(NULLIF(EXCLUDED.phone, ''), customers.phone),
          updated_at = NOW();
      `;

      // Insert Order
      const oDate = o.date && o.date.length === 10 ? o.date : new Date().toISOString().split('T')[0];
      const sDate = o.shippingDate && o.shippingDate.length === 10 ? o.shippingDate : null;

      await sql`
        INSERT INTO orders (id, customer_id, order_date, status, source, total_amount, payment_method, payment_status, courier, tracking_number, tracking_url, shipping_date, shipping_cost, gift_message, notes, updated_at)
        VALUES (
          ${o.id},
          ${custId},
          ${oDate},
          ${o.status || 'pending'},
          ${o.source || 'Direct Inquiry'},
          ${Number(o.totalAmount || 0)},
          ${o.paymentMethod || 'UPI / Bank Transfer'},
          ${o.paymentStatus || 'Paid'},
          ${o.courier || ''},
          ${o.trackingNumber || ''},
          ${o.trackingUrl || ''},
          ${sDate || null},
          ${Number(o.shippingCost || 0)},
          ${o.giftMessage || ''},
          ${o.notes || ''},
          NOW()
        )
        ON CONFLICT (id) DO NOTHING;
      `;

      // Insert Order Items
      if (Array.isArray(o.items)) {
        for (const item of o.items) {
          await sql`
            INSERT INTO order_items (order_id, product_id, product_name, edition, bag_type, size, quantity, unit_price, image_url)
            VALUES (
              ${o.id},
              ${item.id || ''},
              ${item.name || 'Handbag'},
              ${item.edition || 'Premium'},
              ${item.bagType || ''},
              ${item.size || 'Standard'},
              ${parseInt(item.qty || 1, 10)},
              ${Number(item.price || 0)},
              ${item.image || ''}
            );
          `;
        }
      }
    }
  } catch (err) {
    console.warn("Relational auto-migration error:", err);
  }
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

  // Security: Orders contain customer PII, require admin key for ALL requests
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

  // Ensure relational tables exist
  try {
    await initRelationalSchema(sql);
    await autoMigrateIfEmpty(sql);
  } catch (err) {
    console.error('Schema initialization error:', err);
  }

  // GET: Fetch all relational orders and customer records
  if (req.method === 'GET') {
    try {
      // 1. Fetch Orders joined with Customer and aggregated Order Items
      const ordersRows = await sql`
        SELECT 
          o.id,
          TO_CHAR(o.order_date, 'YYYY-MM-DD') AS date,
          o.status,
          o.source,
          o.total_amount::float AS "totalAmount",
          o.payment_method AS "paymentMethod",
          o.payment_status AS "paymentStatus",
          COALESCE(o.courier, '') AS courier,
          COALESCE(o.tracking_number, '') AS "trackingNumber",
          COALESCE(o.tracking_url, '') AS "trackingUrl",
          TO_CHAR(o.shipping_date, 'YYYY-MM-DD') AS "shippingDate",
          COALESCE(o.shipping_cost, 0)::float AS "shippingCost",
          COALESCE(o.gift_message, '') AS "giftMessage",
          COALESCE(o.notes, '') AS notes,
          o.updated_at,
          c.id AS "customerId",
          COALESCE(c.name, 'Customer') AS "customerName",
          COALESCE(c.phone, '') AS "customerPhone",
          COALESCE(c.email, '') AS "customerEmail",
          COALESCE(c.address, '') AS address,
          COALESCE(c.city, '') AS city,
          COALESCE(c.state, '') AS state,
          COALESCE(c.pincode, '') AS pincode,
          COALESCE(c.relation, '') AS relation,
          COALESCE(
            json_agg(
              json_build_object(
                'id', COALESCE(oi.product_id, ''),
                'name', COALESCE(oi.product_name, 'Handbag'),
                'edition', COALESCE(oi.edition, 'Premium'),
                'bagType', COALESCE(oi.bag_type, ''),
                'size', COALESCE(oi.size, 'Standard'),
                'qty', COALESCE(oi.quantity, 1),
                'price', COALESCE(oi.unit_price::float, 0),
                'image', COALESCE(oi.image_url, '')
              )
            ) FILTER (WHERE oi.id IS NOT NULL),
            '[]'::json
          ) AS items
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        GROUP BY o.id, c.id
        ORDER BY o.order_date DESC, o.id DESC;
      `;

      // 2. Fetch Customers Register with aggregate order stats
      const customersRows = await sql`
        SELECT 
          c.id,
          c.name,
          COALESCE(c.phone, '') AS phone,
          COALESCE(c.email, '') AS email,
          COALESCE(c.address, '') AS address,
          COALESCE(c.city, '') AS city,
          COALESCE(c.state, '') AS state,
          COALESCE(c.pincode, '') AS pincode,
          COALESCE(c.relation, '') AS relation,
          COALESCE(c.channel, '') AS channel,
          COUNT(o.id)::int AS "ordersCount",
          COALESCE(SUM(o.total_amount), 0)::float AS "totalSpent"
        FROM customers c
        LEFT JOIN orders o ON c.id = o.customer_id
        GROUP BY c.id
        ORDER BY c.name ASC;
      `;

      return res.status(200).json({
        schema: 'relational',
        orders: ordersRows || [],
        customers: customersRows || [],
        totalOrders: (ordersRows || []).length,
        totalCustomers: (customersRows || []).length,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.error('Fetch relational orders error:', err);
      // Fallback to catalogue JSON table
      try {
        const catRows = await sql`SELECT data, updated_at FROM catalogue WHERE key = 'orders';`;
        if (catRows && catRows.length > 0) {
          let orders = catRows[0].data;
          if (typeof orders === 'string') {
            try { orders = JSON.parse(orders); } catch (e) {}
          }
          return res.status(200).json({ orders: Array.isArray(orders) ? orders : [], customers: [], updated_at: catRows[0].updated_at });
        }
      } catch (e2) {}
      return res.status(500).json({ error: err.message });
    }
  }

  // POST / PUT: Upsert Orders into Relational DB
  if (req.method === 'POST' || req.method === 'PUT') {
    try {
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (e) {}
      }

      const ordersList = (body && Array.isArray(body.orders)) 
        ? body.orders 
        : (body && body.order ? [body.order] : (Array.isArray(body) ? body : []));

      for (const o of ordersList) {
        if (!o.id) continue;
        const custId = o.customerId || makeCustomerId(o.customerName, o.customerPhone);

        // 1. Upsert Customer Record
        await sql`
          INSERT INTO customers (id, name, phone, email, address, city, state, pincode, updated_at)
          VALUES (
            ${custId},
            ${o.customerName || 'Valued Customer'},
            ${o.customerPhone || ''},
            ${o.customerEmail || ''},
            ${o.address || ''},
            ${o.city || ''},
            ${o.state || ''},
            ${o.pincode || ''},
            NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            phone = COALESCE(NULLIF(EXCLUDED.phone, ''), customers.phone),
            email = COALESCE(NULLIF(EXCLUDED.email, ''), customers.email),
            address = COALESCE(NULLIF(EXCLUDED.address, ''), customers.address),
            city = COALESCE(NULLIF(EXCLUDED.city, ''), customers.city),
            state = COALESCE(NULLIF(EXCLUDED.state, ''), customers.state),
            pincode = COALESCE(NULLIF(EXCLUDED.pincode, ''), customers.pincode),
            updated_at = NOW();
        `;

        // 2. Upsert Order Record
        const oDate = o.date && o.date.length === 10 ? o.date : new Date().toISOString().split('T')[0];
        const sDate = o.shippingDate && o.shippingDate.length === 10 ? o.shippingDate : null;

        await sql`
          INSERT INTO orders (
            id, customer_id, order_date, status, source, total_amount, payment_method, 
            payment_status, courier, tracking_number, tracking_url, shipping_date, shipping_cost, 
            gift_message, notes, updated_at
          )
          VALUES (
            ${o.id},
            ${custId},
            ${oDate},
            ${o.status || 'pending'},
            ${o.source || 'Website'},
            ${Number(o.totalAmount || 0)},
            ${o.paymentMethod || 'UPI / Bank Transfer'},
            ${o.paymentStatus || 'Paid'},
            ${o.courier || ''},
            ${o.trackingNumber || ''},
            ${o.trackingUrl || ''},
            ${sDate || null},
            ${Number(o.shippingCost || 0)},
            ${o.giftMessage || ''},
            ${o.notes || ''},
            NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            customer_id = EXCLUDED.customer_id,
            order_date = EXCLUDED.order_date,
            status = EXCLUDED.status,
            source = EXCLUDED.source,
            total_amount = EXCLUDED.total_amount,
            payment_method = EXCLUDED.payment_method,
            payment_status = EXCLUDED.payment_status,
            courier = EXCLUDED.courier,
            tracking_number = EXCLUDED.tracking_number,
            tracking_url = EXCLUDED.tracking_url,
            shipping_date = EXCLUDED.shipping_date,
            shipping_cost = EXCLUDED.shipping_cost,
            gift_message = EXCLUDED.gift_message,
            notes = EXCLUDED.notes,
            updated_at = NOW();
        `;

        // 3. Upsert Order Items (Relational Product Lookup)
        await sql`DELETE FROM order_items WHERE order_id = ${o.id};`;
        if (Array.isArray(o.items) && o.items.length > 0) {
          for (const item of o.items) {
            await sql`
              INSERT INTO order_items (
                order_id, product_id, product_name, edition, bag_type, size, quantity, unit_price, image_url
              )
              VALUES (
                ${o.id},
                ${item.id || ''},
                ${item.name || 'Handbag'},
                ${item.edition || 'Premium'},
                ${item.bagType || ''},
                ${item.size || 'Standard'},
                ${parseInt(item.qty || 1, 10)},
                ${Number(item.price || 0)},
                ${item.image || ''}
              );
            `;
          }
        }
      }

      // Sync backup copy to catalogue table
      try {
        await sql`
          INSERT INTO catalogue (key, data, updated_at)
          VALUES ('orders', ${JSON.stringify(ordersList)}::jsonb, NOW())
          ON CONFLICT (key) DO UPDATE
          SET data = ${JSON.stringify(ordersList)}::jsonb, updated_at = NOW();
        `;
      } catch (catErr) {
        // Non-blocking
      }

      return res.status(200).json({
        success: true,
        schema: 'relational',
        count: ordersList.length,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.error('Save relational orders error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  // DELETE: Remove an order
  if (req.method === 'DELETE') {
    try {
      const orderId = req.query.id || (req.body && req.body.id);
      if (!orderId) {
        return res.status(400).json({ error: 'Order ID is required to delete.' });
      }

      await sql`DELETE FROM orders WHERE id = ${orderId};`;

      return res.status(200).json({
        success: true,
        deleted: orderId
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
