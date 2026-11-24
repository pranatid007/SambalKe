/**
 * SambalKe Studio Manager — Order Management & Customer Shipping Dispatch
 */

// Helper: Common Courier Tracking URL Resolvers
const COURIER_TRACKING_URLS = {
  'Delhivery': (awb) => `https://www.delhivery.com/track/package/${awb}`,
  'Blue Dart': (awb) => `https://www.bluedart.com/tracking?trackNumber=${awb}`,
  'DTDC': (awb) => `https://www.dtdc.in/tracking/shipment-tracking.asp?strCnno=${awb}`,
  'India Post': (awb) => `https://www.indiapost.gov.in/_layouts/15/dpt.cpt.ui/capchafortracking.aspx`,
  'DHL Express': (awb) => `https://www.dhl.com/en/express/tracking.html?AWB=${awb}`,
  'FedEx': (awb) => `https://www.fedex.com/fedextrack/?trknbr=${awb}`,
  'Shiprocket': (awb) => `https://shiprocket.co/tracking/${awb}`
};

// Global XSS Sanitizer Utility
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
if (typeof window !== 'undefined') {
  window.escapeHtml = escapeHtml;
}

// Safe CDN Resolver
function safeResolveCdnUrl(url) {
  if (typeof resolveCdnUrl === 'function') return resolveCdnUrl(url);
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;
  const VERCEL_BLOB_BASE = 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com';
  if (url.startsWith('images/')) return `${VERCEL_BLOB_BASE}/${url}`;
  if (url.startsWith('/images/')) return `${VERCEL_BLOB_BASE}${url}`;
  return url;
}

// Relational Customer ID Generator
function makeCustomerId(name, phone) {
  const base = (name || 'customer')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
  const phoneSuffix = (phone || '').replace(/\D/g, '').slice(-4);
  return phoneSuffix ? `cust_${base}_${phoneSuffix}` : `cust_${base || 'unknown'}`;
}

// Master Imported Orders from SambalKe Master Workbook (Order Tracker)
const DEFAULT_INITIAL_ORDERS = [
  {
    "id": "SBK-1001",
    "date": "2026-09-19",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Anita Satpathy",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1001",
        "name": "Blue Putli Print (Tote Bag)",
        "edition": "Basic",
        "price": 1100,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/categories/cat_tote_bag.jpg"
      }
    ],
    "totalAmount": 1100,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-09-29",
    "notes": "Relation: Mother-PD \u2022 Channel: Internal Connect \u2022 Bag Type: Tote Bag \u2022 Size: Standard \u2022 Target Date: 2026-09-29"
  },
  {
    "id": "SBK-1002",
    "date": "2026-09-19",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Pammi Susari",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1002",
        "name": "Blue Putli Print (Tote Bag)",
        "edition": "Basic",
        "price": 1000,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/categories/cat_tote_bag.jpg"
      }
    ],
    "totalAmount": 1000,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-09-29",
    "notes": "Relation: Cousin Sister-Mayi \u2022 Channel: Internal Connect \u2022 Bag Type: Tote Bag \u2022 Size: Large \u2022 Target Date: 2026-09-29"
  },
  {
    "id": "SBK-1003",
    "date": "2026-09-19",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Anita Satpathy(for Mukul Aunty)",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1003",
        "name": "Blue Kuteer Crescent",
        "edition": "Basic",
        "price": 1000,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_kuteer_crescent.jpg"
      }
    ],
    "totalAmount": 1000,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-09-29",
    "notes": "Relation: Mother-PD \u2022 Channel: Internal Connect \u2022 Bag Type: Crescent Hobo \u2022 Size: Standard \u2022 Target Date: 2026-09-29"
  },
  {
    "id": "SBK-1004",
    "date": "2026-09-24",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Parimala",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1004",
        "name": "Red Diamond",
        "edition": "Basic",
        "price": 1150,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/luxe_crimson_passapalli.jpg"
      }
    ],
    "totalAmount": 1150,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-02",
    "notes": "Relation: Manipal Friend-PD \u2022 Channel: Internal Connect \u2022 Bag Type: Crescent Hobo \u2022 Size: Large \u2022 Target Date: 2026-10-02"
  },
  {
    "id": "SBK-1005",
    "date": "2026-09-28",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Abhisek S",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1005",
        "name": "Hirak Arc",
        "edition": "Premium",
        "price": 1200,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_hirak_arc.jpg"
      }
    ],
    "totalAmount": 1200,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-10",
    "notes": "Relation: College Friend-PD \u2022 Channel: Internal Connect \u2022 Bag Type: Crescent Hobo \u2022 Size: Large \u2022 Target Date: 2026-10-10"
  },
  {
    "id": "SBK-1006",
    "date": "2026-09-28",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Abhisek S",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1006",
        "name": "Classic Passapalli",
        "edition": "Premium",
        "price": 1800,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/luxe_crimson_passapalli.jpg"
      }
    ],
    "totalAmount": 1800,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-10",
    "notes": "Relation: College Friend-PD \u2022 Channel: Internal Connect \u2022 Bag Type: Crescent Hobo \u2022 Size: Large \u2022 Target Date: 2026-10-10"
  },
  {
    "id": "SBK-1007",
    "date": "2026-10-02",
    "status": "delivered",
    "source": "Direct Referral",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Sampa Dash",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1007",
        "name": "Hirak Arc",
        "edition": "Premium",
        "price": 1200,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_hirak_arc.jpg"
      }
    ],
    "totalAmount": 1200,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-11",
    "notes": "Relation: Aunt-PD \u2022 Channel: Relative \u2022 Bag Type: Crescent Hobo \u2022 Size: Large \u2022 Target Date: 2026-10-11"
  },
  {
    "id": "SBK-1008",
    "date": "2026-10-02",
    "status": "delivered",
    "source": "Direct Referral",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Sampa Dash",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1008",
        "name": "Classic Passapalli",
        "edition": "Premium",
        "price": 1500,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/luxe_crimson_passapalli.jpg"
      }
    ],
    "totalAmount": 1500,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-11",
    "notes": "Relation: Aunt-PD \u2022 Channel: Relative \u2022 Bag Type: Crescent Hobo \u2022 Size: Large \u2022 Target Date: 2026-10-11"
  },
  {
    "id": "SBK-1009",
    "date": "2026-10-05",
    "status": "delivered",
    "source": "Instagram",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Yukta(askyukta)",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1009",
        "name": "Van Katha",
        "edition": "Premium",
        "price": 1500,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_van_katha.jpg"
      }
    ],
    "totalAmount": 1500,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-24",
    "notes": "Relation: Online Customer \u2022 Bag Type: Crescent Hobo \u2022 Size: Standard \u2022 Target Date: 2026-10-05"
  },
  {
    "id": "SBK-1010",
    "date": "2026-10-11",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Neha Goel",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1010",
        "name": "Konark Chakra",
        "edition": "Premium",
        "price": 1900,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_konark_chakra.jpg"
      }
    ],
    "totalAmount": 1900,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-21",
    "notes": "Relation: College Friend-Nihar \u2022 Channel: Internal Connect \u2022 Bag Type: Crescent Hobo \u2022 Size: Standard \u2022 Customized: Yes \u2022 Target Date: 2026-10-21"
  },
  {
    "id": "SBK-1011",
    "date": "2026-10-16",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Asha Tulshyan",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1011",
        "name": "Blue Checks",
        "edition": "Luxe",
        "price": 3150,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/luxe_crimson_passapalli.jpg"
      }
    ],
    "totalAmount": 3150,
    "giftMessage": "",
    "courier": "India Post",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-29",
    "notes": "Relation: Professional Networl \u2022 Channel: Internal Connect \u2022 Bag Type: Crescent Hobo \u2022 Size: Standard \u2022 Target Date: 2026-10-28"
  },
  {
    "id": "SBK-1012",
    "date": "2026-10-16",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Asha Tulshyan",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1012",
        "name": "Konark Chakra",
        "edition": "Premium",
        "price": 2150,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_konark_chakra.jpg"
      }
    ],
    "totalAmount": 2150,
    "giftMessage": "",
    "courier": "India Post",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-29",
    "notes": "Relation: Professional Networl \u2022 Channel: Internal Connect \u2022 Bag Type: Crescent Hobo \u2022 Size: Standard \u2022 Target Date: 2026-10-28"
  },
  {
    "id": "SBK-1013",
    "date": "2026-10-16",
    "status": "shipped",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Divya Anand",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1013",
        "name": "Regal Bloom",
        "edition": "Premium",
        "price": 2050,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_regal_bloom.jpg"
      }
    ],
    "totalAmount": 2050,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-30",
    "notes": "Relation: College Friend-PD \u2022 Channel: Internal Connect \u2022 Bag Type: Crescent Hobo \u2022 Size: Standard \u2022 Target Date: 2026-10-30"
  },
  {
    "id": "SBK-1014",
    "date": "2026-10-16",
    "status": "shipped",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Pending",
    "customerName": "Divya Anand",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1014",
        "name": "Van Katha (Bagpack)",
        "edition": "Premium",
        "price": 3000,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_van_katha.jpg"
      }
    ],
    "totalAmount": 3000,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-16",
    "notes": "Relation: College Friend-PD \u2022 Channel: Internal Connect \u2022 Bag Type: Bagpack \u2022 Size: Small - Kids"
  },
  {
    "id": "SBK-1015",
    "date": "2026-10-24",
    "status": "delivered",
    "source": "Instagram",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Sulagna Mishra(coldcoffee_821)",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1015",
        "name": "Van Katha",
        "edition": "Premium",
        "price": 2050,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/prem_van_katha.jpg"
      }
    ],
    "totalAmount": 2050,
    "giftMessage": "",
    "courier": "India Post",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-10-31",
    "notes": "Relation: Online Customer \u2022 Bag Type: Crescent Hobo \u2022 Size: Standard \u2022 Target Date: 2026-11-05"
  },
  {
    "id": "SBK-1016",
    "date": "2026-11-02",
    "status": "delivered",
    "source": "Direct Inquiry",
    "paymentMethod": "UPI / Bank Transfer",
    "paymentStatus": "Paid",
    "customerName": "Anita Satpathy",
    "customerPhone": "",
    "customerEmail": "",
    "address": "",
    "city": "",
    "state": "",
    "pincode": "",
    "items": [
      {
        "id": "item-1016",
        "name": "Neel Chakra",
        "edition": "Luxe",
        "price": 2500,
        "qty": 1,
        "image": "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/products/luxe_neel_chakra.jpg"
      }
    ],
    "totalAmount": 2500,
    "giftMessage": "",
    "courier": "",
    "trackingNumber": "",
    "trackingUrl": "",
    "shippingDate": "2026-11-12",
    "notes": "Relation: Mother-PD \u2022 Channel: Internal Connect(for gifting) \u2022 Bag Type: Crescent Hobo \u2022 Size: Standard \u2022 Target Date: 2026-11-12"
  }
];

// Initialize State
if (!window.AdminState) window.AdminState = {};
if (!window.AdminState.ordersList || window.AdminState.ordersList.length === 0) {
  try {
    const cached = typeof localStorage !== 'undefined' ? localStorage.getItem('sambalke_orders') : null;
    window.AdminState.ordersList = cached ? JSON.parse(cached) : [...DEFAULT_INITIAL_ORDERS];
  } catch (e) {
    window.AdminState.ordersList = [...DEFAULT_INITIAL_ORDERS];
  }
}
window.AdminState.orderFilter = window.AdminState.orderFilter || 'all';
window.AdminState.orderCategoryFilter = window.AdminState.orderCategoryFilter || 'all';
window.AdminState.orderEditionFilter = window.AdminState.orderEditionFilter || 'all';
window.AdminState.orderPrintFilter = window.AdminState.orderPrintFilter || 'all';
window.AdminState.orderSearch = window.AdminState.orderSearch || '';
window.AdminState.orderSortCol = window.AdminState.orderSortCol || 'date';
window.AdminState.orderSortDir = window.AdminState.orderSortDir || 'desc';

// Load Orders Data
async function loadOrdersData(isManual = false) {
  // 1. Check LocalStorage
  const cached = localStorage.getItem('sambalke_orders');
  if (cached) {
    try {
      window.AdminState.ordersList = JSON.parse(cached);
    } catch (e) {
      window.AdminState.ordersList = [...DEFAULT_INITIAL_ORDERS];
    }
  } else {
    window.AdminState.ordersList = [...DEFAULT_INITIAL_ORDERS];
  }

  // Purge legacy test dummy orders (Aarushi / Priyanka) if present in client cache
  if (Array.isArray(window.AdminState.ordersList) && window.AdminState.ordersList.some(o => o.customerName === 'Aarushi Sengupta' || o.customerName === 'Priyanka Nair')) {
    window.AdminState.ordersList = window.AdminState.ordersList.filter(o => o.customerName !== 'Aarushi Sengupta' && o.customerName !== 'Priyanka Nair');
    localStorage.setItem('sambalke_orders', JSON.stringify(window.AdminState.ordersList));
  }

  updateNavOrdersBadge();

  // 2. Fetch from Neon Postgres via /api/orders
  try {
    const creds = typeof getAdminCredentials === 'function' ? getAdminCredentials() : { password: 'sambalke2026' };
    const res = await fetch(`/api/orders?t=${Date.now()}`, {
      headers: {
        'Authorization': `Bearer ${creds.password}`
      }
    });

    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.orders) && data.orders.length > 0) {
        window.AdminState.ordersList = data.orders.filter(o => o.customerName !== 'Aarushi Sengupta' && o.customerName !== 'Priyanka Nair');
        window.AdminState.customersList = Array.isArray(data.customers) ? data.customers : [];
        localStorage.setItem('sambalke_orders', JSON.stringify(window.AdminState.ordersList));
        updateNavOrdersBadge();
        if (isManual && typeof showToast === 'function') {
          showToast(`✓ Cloud sync complete: ${window.AdminState.ordersList.length} orders loaded`);
        }
      } else if (DEFAULT_INITIAL_ORDERS.length > 0 && (!data || !data.orders || data.orders.length === 0)) {
        window.AdminState.ordersList = [...DEFAULT_INITIAL_ORDERS];
        saveOrdersData(true);
      }
    }
  } catch (err) {
    console.log("Using cached/local orders data", err);
  }

  // If active tab is orders, render
  if (window.AdminState.activeTab === 'orders') {
    renderOrdersTab();
  }
}

// Save Orders Data
async function saveOrdersData(isSilent = false) {
  localStorage.setItem('sambalke_orders', JSON.stringify(window.AdminState.ordersList));
  updateNavOrdersBadge();

  if (!isSilent && typeof showToast === 'function') {
    showToast('✓ Order details updated');
  }

  try {
    const creds = typeof getAdminCredentials === 'function' ? getAdminCredentials() : { password: 'sambalke2026' };
    await fetch(`/api/orders?t=${Date.now()}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${creds.password}`
      },
      body: JSON.stringify({
        orders: window.AdminState.ordersList
      })
    });
  } catch (err) {
    console.warn("Cloud save orders error:", err);
  }
}

// Update Sidebar Badge
function updateNavOrdersBadge() {
  const badge = document.getElementById('navOrdersBadge');
  if (badge) {
    const orders = window.AdminState.ordersList || [];
    const totalCount = orders.length;
    const pendingCount = orders.filter(o => o.status === 'pending' || o.status === 'ready').length;
    
    // Display total order count so user never feels orders are missing
    badge.textContent = totalCount;
    badge.title = `${totalCount} Total Orders (${pendingCount} Pending Dispatch)`;
    badge.style.display = totalCount > 0 ? 'inline-block' : 'none';
  }
}

// Filter & Search Functions
function setOrderFilter(status) {
  window.AdminState.orderFilter = status;
  renderOrdersTab();
}

function handleOrderSearch(e) {
  window.AdminState.orderSearch = e.target.value;
  renderOrdersTab();
}

function clearOrderSearch() {
  window.AdminState.orderSearch = '';
  const input = document.getElementById('orderSearchInput');
  if (input) {
    input.value = '';
    input.focus();
  }
  renderOrdersTab();
}

// Product & Sub-Category Classification Helpers
function extractCleanPrintName(itemName) {
  if (!itemName) return '';
  return itemName
    .replace(/^(luxe|premium|basic)\s*[-–—:]\s*/i, '')
    .replace(/\s*\((tote bag|bagpack|potli|backpack|sling bag|shoulder bag|crescent|hobo|luxe|premium|basic)\)\s*/ig, '')
    .replace(/\s+print\s*/ig, ' ')
    .replace(/\s+crescent\s*/ig, ' ')
    .replace(/\s+hobo\s*/ig, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getOrderCategoryInfo(order) {
  const notes = (order.notes || '').toLowerCase();
  const firstItem = (order.items && order.items[0]) ? order.items[0] : null;
  const itemName = (firstItem ? firstItem.name : '').toLowerCase();

  if (notes.includes('bag type: tote') || itemName.includes('tote')) {
    return { key: 'tote', label: 'Tote Bag', icon: '🛍️' };
  }
  if (notes.includes('bag type: bagpack') || notes.includes('backpack') || itemName.includes('backpack') || itemName.includes('bagpack')) {
    return { key: 'backpack', label: 'Backpack', icon: '🎒' };
  }
  if (notes.includes('potli') || notes.includes('putli') || itemName.includes('potli') || (itemName.includes('putli') && !itemName.includes('tote'))) {
    return { key: 'potli', label: 'Festive Potli', icon: '🎀' };
  }
  if (notes.includes('sling') || itemName.includes('sling')) {
    return { key: 'sling', label: 'Sling Bag', icon: '👝' };
  }
  if (notes.includes('shoulder') || itemName.includes('shoulder')) {
    return { key: 'shoulder', label: 'Shoulder Bag', icon: '👜' };
  }
  if (notes.includes('pouch') || itemName.includes('pouch') || itemName.includes('utility')) {
    return { key: 'pouch', label: 'Pouch & Utility', icon: '📱' };
  }
  if (notes.includes('bespoke') || itemName.includes('custom') || itemName.includes('bespoke')) {
    return { key: 'bespoke', label: 'Bespoke Weave', icon: '✂️' };
  }
  return { key: 'crescent', label: 'Crescent Hobo', icon: '🌙' };
}

function getCategoryCounts(ordersList) {
  const counts = { all: (ordersList || []).length, crescent: 0, potli: 0, tote: 0, backpack: 0, sling: 0, shoulder: 0, pouch: 0, bespoke: 0 };
  (ordersList || []).forEach(o => {
    const cat = getOrderCategoryInfo(o).key;
    if (counts[cat] !== undefined) counts[cat]++;
  });
  return counts;
}

function getEditionCounts(ordersList) {
  const counts = { all: (ordersList || []).length, luxe: 0, premium: 0, basic: 0 };
  (ordersList || []).forEach(o => {
    const eds = (o.items || []).map(i => (i.edition || '').toLowerCase());
    if (eds.some(e => e.includes('luxe'))) counts.luxe++;
    if (eds.some(e => e.includes('prem'))) counts.premium++;
    if (eds.some(e => e.includes('basic') || e.includes('classic') || e.includes('bespoke'))) counts.basic++;
  });
  return counts;
}

function getAvailablePrintOptions(ordersList) {
  const printsMap = new Map();
  (ordersList || []).forEach(o => {
    (o.items || []).forEach(item => {
      const clean = extractCleanPrintName(item.name);
      if (clean) printsMap.set(clean, (printsMap.get(clean) || 0) + 1);
    });
  });

  // Preserve active selection even if not in the current slice
  const cur = window.AdminState && window.AdminState.orderPrintFilter;
  if (cur && cur !== 'all' && !printsMap.has(cur)) {
    printsMap.set(cur, 0);
  }

  // Sort by count descending (most orders first), then alphabetically
  return Array.from(printsMap.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0]);
  });
}

function renderCategoryOptionsHtml(orders, activeCategory) {
  const catCounts = getCategoryCounts(orders);
  const total = (orders || []).length;
  const categories = [
    { key: 'all', label: `All Products (${total})` },
    { key: 'crescent', label: `🌙 Crescent Hobo (${catCounts.crescent || 0})` },
    { key: 'tote', label: `🛍️ Tote Bag (${catCounts.tote || 0})` },
    { key: 'backpack', label: `🎒 Backpack (${catCounts.backpack || 0})` },
    { key: 'potli', label: `🎀 Festive Potli (${catCounts.potli || 0})` },
    { key: 'sling', label: `👝 Sling & Crossbody (${catCounts.sling || 0})` },
    { key: 'shoulder', label: `👜 Shoulder Bag (${catCounts.shoulder || 0})` },
    { key: 'pouch', label: `📱 Pouch & Utility (${catCounts.pouch || 0})` },
    { key: 'bespoke', label: `✂️ Bespoke Weave (${catCounts.bespoke || 0})` }
  ];
  return categories.map(c => `
    <option value="${c.key}" ${activeCategory === c.key ? 'selected' : ''}>${c.label}</option>
  `).join('');
}

function renderEditionOptionsHtml(orders, activeEdition) {
  const edCounts = getEditionCounts(orders);
  const total = (orders || []).length;
  const editions = [
    { key: 'all', label: `All Editions (${total})` },
    { key: 'luxe', label: `✨ Luxe Edition (${edCounts.luxe || 0})` },
    { key: 'premium', label: `🌟 Premium Edition (${edCounts.premium || 0})` },
    { key: 'basic', label: `🏷️ Basic / Bespoke (${edCounts.basic || 0})` }
  ];
  return editions.map(e => `
    <option value="${e.key}" ${activeEdition === e.key ? 'selected' : ''}>${e.label}</option>
  `).join('');
}

function renderPrintOptionsHtml(orders, activePrint) {
  const printOptions = getAvailablePrintOptions(orders);
  let html = `<option value="all">All Weave Prints (${printOptions.length})</option>`;
  printOptions.forEach(([pName, pCount]) => {
    html += `<option value="${escapeHtml(pName)}" ${activePrint === pName ? 'selected' : ''}>${escapeHtml(pName)}${pCount > 0 ? ` (${pCount})` : ''}</option>`;
  });
  return html;
}

function handleProductFilterChange(filterKey, value) {
  if (filterKey === 'category') {
    window.AdminState.orderCategoryFilter = value;
  } else if (filterKey === 'edition') {
    window.AdminState.orderEditionFilter = value;
  } else if (filterKey === 'print') {
    window.AdminState.orderPrintFilter = value;
  }
  renderOrdersTab();
}

function resetAllOrderFilters() {
  window.AdminState.orderFilter = 'all';
  window.AdminState.orderCategoryFilter = 'all';
  window.AdminState.orderEditionFilter = 'all';
  window.AdminState.orderPrintFilter = 'all';
  window.AdminState.orderSearch = '';

  const searchInput = document.getElementById('orderSearchInput');
  if (searchInput) searchInput.value = '';

  const selCat = document.getElementById('filterProductCategory');
  if (selCat) selCat.value = 'all';

  const selEd = document.getElementById('filterProductEdition');
  if (selEd) selEd.value = 'all';

  const selPrint = document.getElementById('filterProductPrint');
  if (selPrint) selPrint.value = 'all';

  renderOrdersTab();
}

window.clearOrderSearch = clearOrderSearch;
window.handleOrderSearch = handleOrderSearch;
window.handleProductFilterChange = handleProductFilterChange;
window.resetAllOrderFilters = resetAllOrderFilters;
window.getOrderCategoryInfo = getOrderCategoryInfo;

// Column Sorting Function
function setOrderSort(col) {
  if (window.AdminState.orderSortCol === col) {
    // Toggle sort direction
    window.AdminState.orderSortDir = window.AdminState.orderSortDir === 'asc' ? 'desc' : 'asc';
  } else {
    window.AdminState.orderSortCol = col;
    // Default descending for date, id, total, tracking; ascending for customer, items, status
    window.AdminState.orderSortDir = (col === 'date' || col === 'id' || col === 'total' || col === 'tracking') ? 'desc' : 'asc';
  }
  renderOrdersTab();
}

// Render Sortable Header Helper
function renderSortTh(colKey, label, extraStyle = '') {
  const currentCol = window.AdminState.orderSortCol || 'date';
  const currentDir = window.AdminState.orderSortDir || 'desc';
  const isActive = currentCol === colKey;
  const icon = isActive ? (currentDir === 'asc' ? '▲' : '▼') : '<span class="sort-idle">↕</span>';
  const activeClass = isActive ? 'th-sort-active' : '';
  const dirLabel = isActive ? (currentDir === 'asc' ? 'Ascending (click for Descending)' : 'Descending (click for Ascending)') : 'Click to Sort';

  return `
    <th class="th-sortable ${activeClass}" style="${extraStyle}" onclick="setOrderSort('${colKey}')" title="${label}: ${dirLabel}">
      <div class="th-sort-content">
        <span>${label}</span>
        <span class="th-sort-indicator">${icon}</span>
      </div>
    </th>
  `;
}

// Render Orders Tab
function renderOrdersTab(forceFullReset = false) {
  const container = document.getElementById('tab-orders');
  if (!container) return;

  try {
    const orders = window.AdminState.ordersList || [];
    const currentFilter = window.AdminState.orderFilter || 'all';
    const categoryFilter = window.AdminState.orderCategoryFilter || 'all';
    const editionFilter = window.AdminState.orderEditionFilter || 'all';
    const printFilter = window.AdminState.orderPrintFilter || 'all';
    const rawSearch = window.AdminState.orderSearch || '';
    const query = rawSearch.toLowerCase().trim();

    // Metrics
    const totalCount = orders.length;
    const pendingCount = orders.filter(o => o.status === 'pending').length;
    const readyCount = orders.filter(o => o.status === 'ready').length;
    const shippedCount = orders.filter(o => o.status === 'shipped').length;
    const deliveredCount = orders.filter(o => o.status === 'delivered').length;
    const totalRevenue = orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    // Counts for Category & Edition dropdowns
    const catCounts = getCategoryCounts(orders);
    const editionCounts = getEditionCounts(orders);
    const printOptions = getAvailablePrintOptions(orders);

    // Active product filters status
    const hasActiveFilters = currentFilter !== 'all' || categoryFilter !== 'all' || editionFilter !== 'all' || printFilter !== 'all' || !!query;

    // Filtered List
    const filtered = orders.filter(o => {
      // 1. Order Status Filter
      const matchesStatus = currentFilter === 'all' ? true : o.status === currentFilter;
      if (!matchesStatus) return false;

      // 2. Product Category Filter
      if (categoryFilter !== 'all') {
        const catInfo = getOrderCategoryInfo(o);
        if (catInfo.key !== categoryFilter) return false;
      }

      // 3. Sub-Category / Edition Tier Filter
      if (editionFilter !== 'all') {
        const matchesEdition = (o.items || []).some(item => {
          const ed = (item.edition || '').toLowerCase();
          if (editionFilter === 'luxe') return ed.includes('luxe');
          if (editionFilter === 'premium') return ed.includes('prem');
          if (editionFilter === 'basic') return ed.includes('basic') || ed.includes('classic') || ed.includes('bespoke');
          return true;
        });
        if (!matchesEdition) return false;
      }

      // 4. Weave Print / Color Filter
      if (printFilter !== 'all') {
        const pLower = printFilter.toLowerCase();
        const matchesPrint = (o.items || []).some(item => {
          const cleanName = extractCleanPrintName(item.name).toLowerCase();
          const fullName = (item.name || '').toLowerCase();
          return cleanName.includes(pLower) || fullName.includes(pLower);
        });
        if (!matchesPrint) return false;
      }

      // 5. Search Text Filter
      if (!query) return true;
      const searchTarget = `${o.id || ''} ${o.customerName || ''} ${o.customerPhone || ''} ${o.customerEmail || ''} ${o.city || ''} ${o.state || ''} ${o.courier || ''} ${o.trackingNumber || ''} ${(o.items || []).map(i => `${i.name} ${i.edition || ''}`).join(' ')}`.toLowerCase();
      // Support multi-word search queries (e.g. "anita passapalli")
      const words = query.split(/\s+/).filter(Boolean);
      return words.every(word => searchTarget.includes(word));
    });

    // Sort Filtered List
    const sortCol = window.AdminState.orderSortCol || 'date';
    const sortDir = window.AdminState.orderSortDir || 'desc';

    filtered.sort((a, b) => {
      switch (sortCol) {
        case 'id': {
          const numA = parseInt((a.id || '').replace(/\D/g, ''), 10) || 0;
          const numB = parseInt((b.id || '').replace(/\D/g, ''), 10) || 0;
          if (numA !== numB) return sortDir === 'asc' ? numA - numB : numB - numA;
          return sortDir === 'asc' ? (a.id || '').localeCompare(b.id || '') : (b.id || '').localeCompare(a.id || '');
        }

        case 'date': {
          const dateA = a.date || '';
          const dateB = b.date || '';
          const cmp = dateA.localeCompare(dateB);
          if (cmp !== 0) return sortDir === 'asc' ? cmp : -cmp;
          const numA = parseInt((a.id || '').replace(/\D/g, ''), 10) || 0;
          const numB = parseInt((b.id || '').replace(/\D/g, ''), 10) || 0;
          return numB - numA;
        }

        case 'customer': {
          const nameA = (a.customerName || '').toLowerCase().trim();
          const nameB = (b.customerName || '').toLowerCase().trim();
          const cmp = nameA.localeCompare(nameB);
          return sortDir === 'asc' ? cmp : -cmp;
        }

        case 'items': {
          const itemA = ((a.items && a.items[0] && a.items[0].name) || '').toLowerCase().trim();
          const itemB = ((b.items && b.items[0] && b.items[0].name) || '').toLowerCase().trim();
          const cmp = itemA.localeCompare(itemB);
          return sortDir === 'asc' ? cmp : -cmp;
        }

        case 'total': {
          const valA = Number(a.totalAmount) || 0;
          const valB = Number(b.totalAmount) || 0;
          return sortDir === 'asc' ? valA - valB : valB - valA;
        }

        case 'status': {
          const rank = { pending: 1, ready: 2, shipped: 3, delivered: 4, cancelled: 5 };
          const rankA = rank[a.status] || 99;
          const rankB = rank[b.status] || 99;
          if (rankA !== rankB) return sortDir === 'asc' ? rankA - rankB : rankB - rankA;
          return (a.status || '').localeCompare(b.status || '');
        }

        case 'tracking': {
          const hasTrackingA = !!(a.trackingNumber || a.shippingDate);
          const hasTrackingB = !!(b.trackingNumber || b.shippingDate);
          if (hasTrackingA !== hasTrackingB) {
            return sortDir === 'asc' ? (hasTrackingA ? 1 : -1) : (hasTrackingA ? -1 : 1);
          }
          const valA = `${a.shippingDate || ''} ${a.courier || ''} ${a.trackingNumber || ''}`.trim();
          const valB = `${b.shippingDate || ''} ${b.courier || ''} ${b.trackingNumber || ''}`.trim();
          const cmp = valA.localeCompare(valB);
          return sortDir === 'asc' ? cmp : -cmp;
        }

        default:
          return 0;
      }
    });

    // Helper: generate the table HTML
    const tableHtml = filtered.length === 0 ? `
      <div class="orders-empty-state">
        <div class="orders-empty-icon">👜</div>
        <h3>No Matching Orders Found</h3>
        <p>${hasActiveFilters ? `No orders match your active filter combination (${filtered.length} of ${totalCount} shown).` : 'No orders recorded yet.'} Click below to reset filters or record a new order.</p>
        <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
          ${hasActiveFilters ? `<button class="admin-btn admin-btn-outline" onclick="resetAllOrderFilters()">🔄 Clear All Filters</button>` : ''}
          <button class="admin-btn admin-btn-primary" onclick="openNewOrderModal()">+ Record New Order</button>
        </div>
      </div>
    ` : `
      <table class="orders-table">
        <thead>
          <tr>
            ${renderSortTh('id', 'Order #')}
            ${renderSortTh('date', 'Date')}
            ${renderSortTh('customer', 'Customer')}
            ${renderSortTh('items', 'Handcrafted Items')}
            ${renderSortTh('total', 'Total (₹)')}
            ${renderSortTh('status', 'Order Status')}
            ${renderSortTh('tracking', 'Shipping &amp; Tracking')}
            <th style="text-align: center; width: 60px;">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(order => renderOrderRow(order)).join('')}
        </tbody>
      </table>
    `;

    const existingTableWrapper = document.getElementById('ordersTableWrapper');
    const existingSearchInput = document.getElementById('orderSearchInput');
    const existingCategorySelect = document.getElementById('filterProductCategory');

    // =========================================================================
    // IN-PLACE UPDATE: If the container shell already exists, update only the dynamic parts!
    // Never re-render the search input while typing so focus and cursor are 100% preserved.
    // =========================================================================
    if (!forceFullReset && existingTableWrapper && existingSearchInput && existingCategorySelect) {
      // 1. Update Table contents
      existingTableWrapper.innerHTML = tableHtml;

      // 2. Update Metrics counters
      const elTotal = document.getElementById('orderMetricTotal');
      const elPending = document.getElementById('orderMetricPending');
      const elShipped = document.getElementById('orderMetricShipped');
      const elRevenue = document.getElementById('orderMetricRevenue');
      if (elTotal) elTotal.textContent = totalCount;
      if (elPending) elPending.textContent = pendingCount + readyCount;
      if (elShipped) elShipped.textContent = shippedCount;
      if (elRevenue) elRevenue.textContent = `₹${totalRevenue.toLocaleString('en-IN')}`;

      // 3. Update Status Pills active & counts
      document.querySelectorAll('#ordersStatusPills .status-pill-btn').forEach(btn => {
        const filter = btn.dataset.filter;
        btn.classList.toggle('active', filter === currentFilter);
      });
      const pAll = document.getElementById('pillCountAll');
      const pPending = document.getElementById('pillCountPending');
      const pReady = document.getElementById('pillCountReady');
      const pShipped = document.getElementById('pillCountShipped');
      const pDelivered = document.getElementById('pillCountDelivered');
      if (pAll) pAll.textContent = totalCount;
      if (pPending) pPending.textContent = pendingCount;
      if (pReady) pReady.textContent = readyCount;
      if (pShipped) pShipped.textContent = shippedCount;
      if (pDelivered) pDelivered.textContent = deliveredCount;

      // 4. Update Clear button in search box
      const clearBtn = document.getElementById('orderSearchClearBtn');
      if (clearBtn) {
        clearBtn.style.display = rawSearch ? 'inline-flex' : 'none';
      }

      // 5. Update Product Filter selects & options
      const selCat = document.getElementById('filterProductCategory');
      const selEd = document.getElementById('filterProductEdition');
      const selPrint = document.getElementById('filterProductPrint');
      if (selCat) {
        selCat.innerHTML = renderCategoryOptionsHtml(orders, categoryFilter);
        selCat.value = categoryFilter;
        selCat.classList.toggle('has-value', categoryFilter !== 'all');
      }
      if (selEd) {
        selEd.innerHTML = renderEditionOptionsHtml(orders, editionFilter);
        selEd.value = editionFilter;
        selEd.classList.toggle('has-value', editionFilter !== 'all');
      }
      if (selPrint) {
        selPrint.innerHTML = renderPrintOptionsHtml(orders, printFilter);
        selPrint.value = printFilter;
        selPrint.classList.toggle('has-value', printFilter !== 'all');
      }

      // 6. Update Filter Summary badge & reset button
      const summaryWrap = document.getElementById('ordersFilterSummaryWrap');
      if (summaryWrap) {
        summaryWrap.innerHTML = `
          <span class="orders-filter-count-badge">Showing <strong>${filtered.length}</strong> of ${totalCount} orders</span>
          ${hasActiveFilters ? `
            <button type="button" class="btn-reset-filters" onclick="resetAllOrderFilters()" title="Reset all search &amp; category filters">
              ✕ Reset Filters
            </button>
          ` : ''}
        `;
      }

      // 7. Keep search input in sync only if called from elsewhere (never touch if user is actively focused in it)
      if (document.activeElement !== existingSearchInput) {
        if (existingSearchInput.value !== rawSearch) {
          existingSearchInput.value = rawSearch;
        }
      }

      return;
    }

    // =========================================================================
    // FULL INITIAL RENDER: Builds the static shell on first load
    // =========================================================================
    container.innerHTML = `
      <!-- Top Metrics Row -->
      <div class="orders-metrics-grid" id="ordersMetricsGrid">
        <div class="order-metric-card">
          <div class="order-metric-icon icon-total">📦</div>
          <div class="order-metric-meta">
            <h4>Total Orders</h4>
            <div class="order-metric-value" id="orderMetricTotal">${totalCount}</div>
          </div>
        </div>

        <div class="order-metric-card">
          <div class="order-metric-icon icon-pending">⏳</div>
          <div class="order-metric-meta">
            <h4>Pending Crafting</h4>
            <div class="order-metric-value" id="orderMetricPending">${pendingCount + readyCount}</div>
          </div>
        </div>

        <div class="order-metric-card">
          <div class="order-metric-icon icon-shipped">🚚</div>
          <div class="order-metric-meta">
            <h4>Shipped / Transit</h4>
            <div class="order-metric-value" id="orderMetricShipped">${shippedCount}</div>
          </div>
        </div>

        <div class="order-metric-card">
          <div class="order-metric-icon icon-revenue">₹</div>
          <div class="order-metric-meta">
            <h4>Studio Revenue</h4>
            <div class="order-metric-value" id="orderMetricRevenue">₹${totalRevenue.toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>

      <!-- Controls Bar -->
      <div class="orders-control-bar" id="ordersControlBar">
        <!-- Top Row: Search, Status Pills, Action Buttons -->
        <div class="orders-control-row-top">
          <div class="orders-filters-left">
            <div class="orders-search-box">
              <span class="orders-search-icon">🔍</span>
              <input type="text" id="orderSearchInput" placeholder="Search by customer, order #, phone, AWB..." value="${escapeHtml(rawSearch)}" oninput="handleOrderSearch(event)">
              <button type="button" class="orders-search-clear" id="orderSearchClearBtn" onclick="clearOrderSearch()" title="Clear search" style="${rawSearch ? 'display: inline-flex;' : 'display: none;'}">&times;</button>
            </div>

            <div class="orders-status-pills" id="ordersStatusPills">
              <button class="status-pill-btn ${currentFilter === 'all' ? 'active' : ''}" data-filter="all" onclick="setOrderFilter('all')">All (<span id="pillCountAll">${totalCount}</span>)</button>
              <button class="status-pill-btn ${currentFilter === 'pending' ? 'active' : ''}" data-filter="pending" onclick="setOrderFilter('pending')">Pending (<span id="pillCountPending">${pendingCount}</span>)</button>
              <button class="status-pill-btn ${currentFilter === 'ready' ? 'active' : ''}" data-filter="ready" onclick="setOrderFilter('ready')">Ready (<span id="pillCountReady">${readyCount}</span>)</button>
              <button class="status-pill-btn ${currentFilter === 'shipped' ? 'active' : ''}" data-filter="shipped" onclick="setOrderFilter('shipped')">Shipped (<span id="pillCountShipped">${shippedCount}</span>)</button>
              <button class="status-pill-btn ${currentFilter === 'delivered' ? 'active' : ''}" data-filter="delivered" onclick="setOrderFilter('delivered')">Delivered (<span id="pillCountDelivered">${deliveredCount}</span>)</button>
            </div>
          </div>

          <div class="orders-actions-right">
            <button class="admin-btn admin-btn-outline" onclick="loadOrdersData(true)" title="Fetch live orders from cloud database">
              🔄 Refresh
            </button>
            <button class="admin-btn admin-btn-outline" onclick="exportOrdersToCSV()" title="Download Orders Spreadsheet">
              📥 Export CSV
            </button>
            <button class="admin-btn admin-btn-primary" onclick="openNewOrderModal()">
              + Record New Order
            </button>
          </div>
        </div>

        <!-- Bottom Row: Product Form Factor, Edition Tier, Weave Print Filters & Summary -->
        <div class="orders-control-row-bottom" id="ordersControlRowBottom">
          <div class="orders-product-filters">
            <!-- Product Category Filter -->
            <div class="product-filter-group">
              <label class="product-filter-label" for="filterProductCategory">Product:</label>
              <select id="filterProductCategory" class="product-filter-select ${categoryFilter !== 'all' ? 'has-value' : ''}" onchange="handleProductFilterChange('category', this.value)">
                ${renderCategoryOptionsHtml(orders, categoryFilter)}
              </select>
            </div>

            <!-- Edition Tier Sub-Category Filter -->
            <div class="product-filter-group">
              <label class="product-filter-label" for="filterProductEdition">Edition:</label>
              <select id="filterProductEdition" class="product-filter-select ${editionFilter !== 'all' ? 'has-value' : ''}" onchange="handleProductFilterChange('edition', this.value)">
                ${renderEditionOptionsHtml(orders, editionFilter)}
              </select>
            </div>

            <!-- Weave Print / Color Filter -->
            <div class="product-filter-group">
              <label class="product-filter-label" for="filterProductPrint">Weave / Print:</label>
              <select id="filterProductPrint" class="product-filter-select ${printFilter !== 'all' ? 'has-value' : ''}" onchange="handleProductFilterChange('print', this.value)">
                ${renderPrintOptionsHtml(orders, printFilter)}
              </select>
            </div>
          </div>

          <!-- Active Filter Summary & Reset Button -->
          <div class="orders-filter-summary-wrap" id="ordersFilterSummaryWrap">
            <span class="orders-filter-count-badge">Showing <strong>${filtered.length}</strong> of ${totalCount} orders</span>
            ${hasActiveFilters ? `
              <button type="button" class="btn-reset-filters" onclick="resetAllOrderFilters()" title="Reset all search &amp; category filters">
                ✕ Reset Filters
              </button>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- Orders Table / List -->
      <div class="orders-table-wrapper" id="ordersTableWrapper">
        ${tableHtml}
      </div>
    `;
  } catch (err) {
    console.error("Orders rendering error:", err);
    container.innerHTML = `
      <div style="text-align: center; padding: 4rem 1.5rem; color: #78716C;">
        <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">⚠️</div>
        <h3 style="color: #1C1917; margin-bottom: 0.5rem;">Could not load orders view</h3>
        <p style="margin-bottom: 1.5rem; color: #DC2626;">${escapeHtml(err.message)}</p>
        <button class="admin-btn admin-btn-primary" onclick="loadOrdersData(true)">🔄 Sync &amp; Reload from Cloud</button>
      </div>
    `;
  }
}

// Render Individual Order Row
function renderOrderRow(order) {
  const statusLabels = {
    pending: 'Pending Crafting',
    ready: 'Ready to Ship',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled'
  };

  const statusClass = `status-${order.status || 'pending'}`;
  const firstItem = (order.items && order.items.length > 0) ? order.items[0] : null;
  const itemCount = order.items ? order.items.length : 1;
  const catInfo = getOrderCategoryInfo(order);

  return `
    <tr>
      <!-- Order ID & Source -->
      <td>
        <div class="order-id-cell">
          <span>${order.id}</span>
          <span class="order-source-tag">
            ${order.source === 'WhatsApp' ? '💬 WhatsApp' : (order.source === 'Instagram' || order.source === 'Instagram DM' ? '📸 Instagram' : '🛍️ Store')}
          </span>
        </div>
      </td>

      <!-- Order Date -->
      <td style="white-space: nowrap; font-size: 0.82rem; color: var(--admin-text-muted);">
        ${order.date || 'Today'}
      </td>

      <!-- Customer Details -->
      <td>
        <div class="order-customer-cell">
          <span class="order-customer-name">${escapeHtml(order.customerName || 'Customer')}</span>
          <span class="order-customer-sub">📞 ${order.customerPhone || 'Direct Inquiry'}</span>
          <span class="order-customer-sub">📍 ${order.city || ''} ${order.state ? ', ' + order.state : ''}</span>
        </div>
      </td>

      <!-- Bag Item Details -->
      <td>
        <div class="order-items-cell">
          <img src="${firstItem && firstItem.image ? safeResolveCdnUrl(firstItem.image) : 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg'}" alt="Bag" class="order-item-thumb">
          <div class="order-item-desc">
            <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 0.15rem;">
              <span class="order-item-title">${escapeHtml(firstItem ? firstItem.name : 'Handbag')}</span>
              <span class="order-category-tag" title="Category: ${catInfo.label}">${catInfo.icon} ${catInfo.label}</span>
            </div>
            <span class="order-item-tier">
              ${firstItem && firstItem.edition ? firstItem.edition + ' Edition • ' : ''}Qty: ${firstItem ? firstItem.qty : 1}
              ${itemCount > 1 ? ` (+${itemCount - 1} more)` : ''}
            </span>
          </div>
        </div>
      </td>

      <!-- Amount -->
      <td style="font-weight: 700; white-space: nowrap;">
        ₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}
        ${order.shippingCost > 0 ? `<div style="font-size: 0.7rem; color: var(--admin-text-muted); font-weight: 500;">(incl. ₹${Number(order.shippingCost).toLocaleString('en-IN')} ship)</div>` : ''}
        <div style="font-size: 0.72rem; color: ${order.paymentStatus === 'Paid' ? '#16A34A' : '#D97706'}; font-weight: 600;">
          ${order.paymentStatus || 'Pending'}
        </div>
      </td>

      <!-- Status Badge -->
      <td>
        <span class="status-badge ${statusClass}">
          ${statusLabels[order.status] || order.status}
        </span>
      </td>

      <!-- Courier Tracking -->
      <td>
        <div class="order-tracking-cell">
          ${order.trackingNumber ? `
            <span class="order-courier-name">🚚 ${escapeHtml(order.courier || 'Courier')}</span>
            <a href="${escapeHtml(order.trackingUrl || '#')}" target="_blank" rel="noopener" class="order-awb-number" title="Click to track on courier website">
              ${escapeHtml(order.trackingNumber)} ↗
            </a>
            ${order.shippingDate ? `<span style="font-size: 0.7rem; color: var(--admin-text-muted);">Shipped: ${order.shippingDate}</span>` : ''}
          ` : `
            <span class="order-no-tracking-badge" onclick="openShippingModal('${order.id}')" title="Click to dispatch &amp; add tracking">
              <span class="unfulfilled-dot">●</span> Not dispatched yet
            </span>
          `}
        </div>
      </td>

      <!-- Actions (Sleek 3-Dot Dropdown Menu) -->
      <td style="text-align: center; white-space: nowrap;">
        <button type="button" class="btn-order-menu-trigger" onclick="toggleOrderActionMenu('${order.id}', this, event)" title="Actions for ${order.id}" aria-label="Order actions" aria-haspopup="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="2.2"/>
            <circle cx="12" cy="12" r="2.2"/>
            <circle cx="12" cy="19" r="2.2"/>
          </svg>
        </button>
      </td>
    </tr>
  `;
}

// --------------------------------------------------------------------------
// 3-Dot Action Dropdown Menu Logic
// --------------------------------------------------------------------------
function toggleOrderActionMenu(orderId, triggerEl, event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }

  const existing = document.getElementById('orderActionDropdownPortal');
  if (existing && existing.getAttribute('data-order-id') === orderId) {
    closeOrderActionMenu();
    return;
  }
  closeOrderActionMenu();

  const order = (window.AdminState.ordersList || []).find(o => o.id === orderId);
  if (!order) return;

  const isShipped = !!order.trackingNumber || order.status === 'shipped' || order.status === 'delivered';

  const menu = document.createElement('div');
  menu.id = 'orderActionDropdownPortal';
  menu.className = 'order-action-dropdown-menu';
  menu.setAttribute('data-order-id', orderId);

  menu.innerHTML = `
    <div class="order-dropdown-header">
      <span class="dropdown-order-id">${escapeHtml(order.id)}</span>
      <span class="dropdown-order-cust" title="${escapeHtml(order.customerName || 'Customer')}">${escapeHtml(order.customerName || 'Customer')}</span>
    </div>

    <!-- Fulfillment / Dispatch -->
    <button type="button" class="order-dropdown-item" onclick="closeOrderActionMenu(); openShippingModal('${order.id}');">
      <span class="dropdown-icon">📦</span>
      <span class="dropdown-label">${isShipped ? 'Edit Courier &amp; Tracking' : 'Dispatch &amp; Add Tracking'}</span>
    </button>

    <!-- WhatsApp Tracking Notification -->
    <button type="button" class="order-dropdown-item item-whatsapp" onclick="closeOrderActionMenu(); sendCustomerShippingWhatsApp('${order.id}');">
      <span class="dropdown-icon">💬</span>
      <span class="dropdown-label">Send WhatsApp Update</span>
    </button>

    <!-- Email Tracking Notification -->
    <button type="button" class="order-dropdown-item" onclick="closeOrderActionMenu(); sendCustomerShippingEmail('${order.id}');">
      <span class="dropdown-icon">✉️</span>
      <span class="dropdown-label">Send Email Update</span>
    </button>

    ${order.trackingNumber ? `
      <!-- Copy Tracking Info -->
      <button type="button" class="order-dropdown-item" onclick="closeOrderActionMenu(); copyOrderTrackingDetails('${order.id}');">
        <span class="dropdown-icon">📋</span>
        <span class="dropdown-label">Copy Tracking Details</span>
      </button>
    ` : ''}

    <div class="order-dropdown-divider"></div>

    <!-- Edit Order Details -->
    <button type="button" class="order-dropdown-item" onclick="closeOrderActionMenu(); openEditOrderModal('${order.id}');">
      <span class="dropdown-icon">✏️</span>
      <span class="dropdown-label">Edit Order Details</span>
    </button>

    <!-- Delete Order -->
    <button type="button" class="order-dropdown-item item-danger" onclick="closeOrderActionMenu(); deleteOrder('${order.id}');">
      <span class="dropdown-icon">🗑️</span>
      <span class="dropdown-label">Delete Order</span>
    </button>
  `;

  document.body.appendChild(menu);

  // Position portal accurately relative to trigger button
  const rect = triggerEl.getBoundingClientRect();
  const menuWidth = 230;
  
  let left = rect.right - menuWidth;
  if (left < 10) left = 10;
  if (left + menuWidth > window.innerWidth - 10) {
    left = window.innerWidth - menuWidth - 10;
  }

  const menuHeight = menu.offsetHeight || 220;
  let top = rect.bottom + window.scrollY + 6;
  const spaceBelow = window.innerHeight - rect.bottom;
  if (spaceBelow < menuHeight + 20 && rect.top > menuHeight + 20) {
    top = rect.top + window.scrollY - menuHeight - 6;
  }

  menu.style.position = 'absolute';
  menu.style.top = `${top}px`;
  menu.style.left = `${left}px`;
  menu.style.zIndex = '99999';

  triggerEl.classList.add('active');
}

function closeOrderActionMenu() {
  const existing = document.getElementById('orderActionDropdownPortal');
  if (existing) existing.remove();
  document.querySelectorAll('.btn-order-menu-trigger.active').forEach(b => b.classList.remove('active'));
}

function copyOrderTrackingDetails(orderId) {
  const order = (window.AdminState.ordersList || []).find(o => o.id === orderId);
  if (!order || !order.trackingNumber) return;

  const info = `Order: ${order.id}\nCourier: ${order.courier || 'Express'}\nTracking / AWB: ${order.trackingNumber}\nTrack Live: ${order.trackingUrl || 'N/A'}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(info).then(() => {
      if (typeof showToast === 'function') {
        showToast(`✓ Copied tracking details for ${order.id}`);
      } else {
        alert(`Copied: ${info}`);
      }
    }).catch(() => {
      prompt("Copy tracking details:", info);
    });
  } else {
    prompt("Copy tracking details:", info);
  }
}

// Global click & esc listener for dropdown dismissal
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#orderActionDropdownPortal') && !e.target.closest('.btn-order-menu-trigger')) {
      closeOrderActionMenu();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeOrderActionMenu();
  });
  window.addEventListener('resize', closeOrderActionMenu);
}

if (typeof window !== 'undefined') {
  window.setOrderSort = setOrderSort;
  window.toggleOrderActionMenu = toggleOrderActionMenu;
  window.closeOrderActionMenu = closeOrderActionMenu;
  window.copyOrderTrackingDetails = copyOrderTrackingDetails;
}

// --------------------------------------------------------------------------
// Quick Shipping / Dispatch Modal
// --------------------------------------------------------------------------
function openShippingModal(orderId) {
  const order = window.AdminState.ordersList.find(o => o.id === orderId);
  if (!order) return;

  const today = new Date().toISOString().split('T')[0];

  const html = `
    <div class="modal-backdrop active" id="shippingModalBackdrop" onclick="if(event.target===this)closeShippingModal()">
      <div class="modal-content" id="shippingModal" style="max-width: 520px;">
        <div class="modal-header">
          <h3>📦 Dispatch Order ${order.id}</h3>
          <button type="button" class="modal-close" onclick="closeShippingModal()">&times;</button>
        </div>

        <div class="modal-body">
          <p style="font-size: 0.85rem; color: var(--admin-text-muted); margin-bottom: 1rem;">
            Enter courier tracking details for <strong>${escapeHtml(order.customerName)}</strong>. Once saved, you can immediately send the tracking link to the customer via WhatsApp or Email.
          </p>

          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label>Courier / Delivery Partner</label>
            <select id="shipModalCourier" class="form-control" onchange="autoFillTrackingUrl('${order.id}')">
              <option value="Delhivery" ${order.courier === 'Delhivery' ? 'selected' : ''}>Delhivery Express</option>
              <option value="Blue Dart" ${order.courier === 'Blue Dart' ? 'selected' : ''}>Blue Dart Express</option>
              <option value="DTDC" ${order.courier === 'DTDC' ? 'selected' : ''}>DTDC Courier</option>
              <option value="India Post" ${order.courier === 'India Post' ? 'selected' : ''}>India Post (Speed Post)</option>
              <option value="Shiprocket" ${order.courier === 'Shiprocket' ? 'selected' : ''}>Shiprocket</option>
              <option value="DHL Express" ${order.courier === 'DHL Express' ? 'selected' : ''}>DHL Express International</option>
              <option value="FedEx" ${order.courier === 'FedEx' ? 'selected' : ''}>FedEx</option>
              <option value="Other" ${!['Delhivery','Blue Dart','DTDC','India Post','Shiprocket','DHL Express','FedEx'].includes(order.courier) && order.courier ? 'selected' : ''}>Other Courier</option>
            </select>
          </div>

          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label>Tracking Number / AWB</label>
            <input type="text" id="shipModalAwb" class="form-control" placeholder="e.g. BD982736410IN" value="${order.trackingNumber || ''}" oninput="autoFillTrackingUrl('${order.id}')">
          </div>

          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label>Tracking Web Link</label>
            <input type="url" id="shipModalUrl" class="form-control" placeholder="https://..." value="${order.trackingUrl || ''}">
          </div>

          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label>Shipping / Courier Cost (₹)</label>
            <input type="number" id="shipModalCost" class="form-control" placeholder="0" min="0" value="${order.shippingCost || 0}">
            <span style="font-size: 0.72rem; color: var(--admin-text-muted);">Postage fee charged / incurred</span>
          </div>

          <div class="form-group" style="margin-bottom: 0.85rem;">
            <label>Shipping Date</label>
            <input type="date" id="shipModalDate" class="form-control" value="${order.shippingDate || today}">
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="admin-btn admin-btn-outline" onclick="closeShippingModal()">Cancel</button>
          <button type="button" class="admin-btn admin-btn-primary" onclick="saveShippingModal('${order.id}')">
            ✓ Save &amp; Mark as Shipped
          </button>
        </div>
      </div>
    </div>
  `;

  let existing = document.getElementById('shippingModalContainer');
  if (!existing) {
    existing = document.createElement('div');
    existing.id = 'shippingModalContainer';
    document.body.appendChild(existing);
  }
  existing.innerHTML = html;
}

function autoFillTrackingUrl() {
  const courier = document.getElementById('shipModalCourier')?.value;
  const awb = document.getElementById('shipModalAwb')?.value.trim();
  const urlInput = document.getElementById('shipModalUrl');
  if (courier && awb && COURIER_TRACKING_URLS[courier] && urlInput) {
    urlInput.value = COURIER_TRACKING_URLS[courier](awb);
  }
}

function closeShippingModal() {
  const container = document.getElementById('shippingModalContainer');
  if (container) container.innerHTML = '';
}

function saveShippingModal(orderId) {
  const order = window.AdminState.ordersList.find(o => o.id === orderId);
  if (!order) return;

  const courier = document.getElementById('shipModalCourier')?.value.trim();
  const awb = document.getElementById('shipModalAwb')?.value.trim();
  const url = document.getElementById('shipModalUrl')?.value.trim();
  const date = document.getElementById('shipModalDate')?.value;
  const cost = Number(document.getElementById('shipModalCost')?.value) || 0;

  order.courier = courier || 'Courier';
  order.trackingNumber = awb || '';
  order.trackingUrl = url || (awb && COURIER_TRACKING_URLS[courier] ? COURIER_TRACKING_URLS[courier](awb) : '');
  order.shippingDate = date || new Date().toISOString().split('T')[0];
  order.shippingCost = cost;
  order.status = 'shipped';

  closeShippingModal();
  saveOrdersData();
  renderOrdersTab();

  if (typeof showToast === 'function') {
    showToast(`✓ Order ${order.id} marked as Shipped! Click 'WhatsApp Update' to notify customer.`);
  }
}

// --------------------------------------------------------------------------
// Customer Notification Triggers (WhatsApp & Email)
// --------------------------------------------------------------------------
function sendCustomerShippingWhatsApp(orderId) {
  const order = window.AdminState.ordersList.find(o => o.id === orderId);
  if (!order) return;

  const itemName = (order.items && order.items.length > 0) ? order.items[0].name : 'Handcrafted Bag';
  const itemEdition = (order.items && order.items.length > 0 && order.items[0].edition) ? ` (${order.items[0].edition} Edition)` : '';
  const trackingMsg = order.trackingNumber 
    ? `🚚 Courier: ${order.courier || 'Express Courier'}\n🔖 Tracking / AWB: ${order.trackingNumber}\n📍 Track Live: ${order.trackingUrl || 'Contact us for live tracking'}`
    : `📦 Your order has been dispatched from our studio and will reach you shortly!`;

  const text = `Namaste ${order.customerName || 'there'}! 👜✨

Delighted to share that your handcrafted SambalKe order has been dispatched from our studio in Odisha!

📦 *Order ID:* ${order.id}
🛍️ *Item:* ${itemName}${itemEdition}
${trackingMsg}

Your bag was carefully woven on traditional wooden pit looms by master artisans and packed with love. We hope you cherish carrying it! ❤️

Warm regards,
*Studio Team | SambalKe*
https://www.sambalke.com`;

  // Sanitize phone number (strip spaces, symbols, ensure 91 for India if 10 digits)
  let phone = (order.customerPhone || '').replace(/\D/g, '');
  if (phone.length === 10) phone = '91' + phone;

  if (!phone) {
    alert("Please add a phone number for this customer first by clicking Edit ✏️.");
    return;
  }

  const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  window.open(waUrl, '_blank');
}

function sendCustomerShippingEmail(orderId) {
  const order = window.AdminState.ordersList.find(o => o.id === orderId);
  if (!order) return;

  if (!order.customerEmail) {
    alert("Please add an email address for this customer first by clicking Edit ✏️.");
    return;
  }

  const itemName = (order.items && order.items.length > 0) ? order.items[0].name : 'Handcrafted Bag';
  const subject = `Your SambalKe Order #${order.id} Has Shipped! 👜`;
  const body = `Namaste ${order.customerName || 'Valued Customer'},\n\nDelighted to share that your handcrafted SambalKe bag has shipped from our studio in Odisha!\n\nOrder ID: ${order.id}\nItem: ${itemName}\nCourier: ${order.courier || 'Express Courier'}\nTracking / AWB: ${order.trackingNumber || 'Available shortly'}\nTrack Online: ${order.trackingUrl || 'https://www.sambalke.com'}\n\nYour bag was carefully woven on traditional wooden pit looms and packaged with love. We hope it brings you immense joy!\n\nWarm regards,\nStudio Team | SambalKe\nhttps://www.sambalke.com\ninfo@sambalke.com`;

  window.location.href = `mailto:${order.customerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// --------------------------------------------------------------------------
// Full Order Create / Edit Modal
// --------------------------------------------------------------------------
function openNewOrderModal() {
  openOrderFormModal(null);
}

function openEditOrderModal(orderId) {
  const order = window.AdminState.ordersList.find(o => o.id === orderId);
  if (order) openOrderFormModal(order);
}

function openOrderFormModal(existingOrder) {
  const isEdit = !!existingOrder;
  let maxNum = 1000;
  (window.AdminState.ordersList || []).forEach(o => {
    const m = (o.id || '').match(/SBK-(\d+)/i);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  });
  const nextId = isEdit ? existingOrder.id : `SBK-${maxNum + 1}`;
  const today = isEdit ? (existingOrder.date || '') : new Date().toISOString().split('T')[0];

  const bagPrints = window.AdminState.printsList || [];
  const otherItems = window.AdminState.otherProductsList || [];
  const allBags = [...bagPrints, ...otherItems];

  const activeFirstItem = isEdit && existingOrder.items && existingOrder.items[0] ? existingOrder.items[0] : null;
  const initialItemName = activeFirstItem ? (activeFirstItem.name || '') : '';
  const initialItemEdition = activeFirstItem && activeFirstItem.edition ? activeFirstItem.edition : 'Luxe';
  const initialItemPrice = activeFirstItem ? (Number(activeFirstItem.price) || 2990) : 2990;
  const initialQty = activeFirstItem ? (Number(activeFirstItem.qty) || 1) : 1;
  const initialShipCost = isEdit ? (Number(existingOrder.shippingCost) || 0) : 0;
  const initialTotal = isEdit ? (Number(existingOrder.totalAmount) || (initialItemPrice * initialQty + initialShipCost)) : (initialItemPrice * initialQty + initialShipCost);

  const isCustomWeave = activeFirstItem && !allBags.some(b => (b.name || '').toLowerCase() === (activeFirstItem.name || '').toLowerCase());

  // Build unique relational customers list for lookup dropdown
  const customersMap = {};
  (window.AdminState.customersList || []).forEach(c => {
    if (c.id) customersMap[c.id] = c;
    else if (c.name) customersMap[c.name] = c;
  });
  (window.AdminState.ordersList || []).forEach(o => {
    const name = (o.customerName || '').trim();
    if (name && !customersMap[name] && !customersMap[o.customerId]) {
      const cId = o.customerId || makeCustomerId(name, o.customerPhone);
      customersMap[cId] = {
        id: cId,
        name: name,
        phone: o.customerPhone || '',
        email: o.customerEmail || '',
        address: o.address || '',
        city: o.city || '',
        state: o.state || '',
        pincode: o.pincode || '',
        ordersCount: 1
      };
    }
  });
  const customerOptions = Object.values(customersMap).sort((a,b) => (a.name || '').localeCompare(b.name || ''));

  const html = `
    <div class="modal-backdrop active" id="orderEditModalBackdrop" onclick="if(event.target===this)closeOrderEditModal()">
      <div class="modal-content" id="orderEditModal" style="max-width: 780px; max-height: 88vh; display: flex; flex-direction: column;">
        <div class="modal-header">
          <div>
            <h3 style="margin: 0; font-size: 1.2rem;">${isEdit ? `✏️ Edit Order #${existingOrder.id}` : '🛍️ Record New Customer Order'}</h3>
            <div style="font-size: 0.78rem; color: var(--admin-text-muted); margin-top: 0.25rem;">
              Order ID: <strong style="font-family: monospace; color: var(--admin-primary); background: #FAF8F5; padding: 0.15rem 0.45rem; border-radius: 4px; border: 1px solid var(--admin-border);">${nextId}</strong>
              <span style="font-size: 0.72rem; color: #16A34A; font-weight: 600; margin-left: 0.35rem;">● Auto-assigned (Locked)</span>
            </div>
          </div>
          <button type="button" class="modal-close" onclick="closeOrderEditModal()">&times;</button>
        </div>

        <div class="modal-body" style="overflow-y: auto;">
          <form id="orderRecordForm" onsubmit="handleOrderFormSubmit(event, '${isEdit ? existingOrder.id : ''}')">
            <!-- Hidden Order ID so users cannot edit the ID -->
            <input type="hidden" id="formOrderId" value="${nextId}">
            
            <div class="order-form-grid">

              <!-- 1. ORDER & SOURCE INFO -->
              <div class="order-form-section-title">1. Order Identity &amp; Channel</div>

              <div class="form-group">
                <label>Order Date *</label>
                <input type="date" id="formOrderDate" class="form-control" value="${today}" required>
              </div>

              <div class="form-group">
                <label>Order Source Channel</label>
                <select id="formOrderSource" class="form-control">
                  <option value="WhatsApp" ${isEdit && existingOrder.source === 'WhatsApp' ? 'selected' : ''}>💬 WhatsApp Concierge</option>
                  <option value="Instagram" ${isEdit && (existingOrder.source === 'Instagram' || existingOrder.source === 'Instagram DM') ? 'selected' : ''}>📸 Instagram DM</option>
                  <option value="Website" ${isEdit && existingOrder.source === 'Website' ? 'selected' : ''}>🛍️ Website Direct</option>
                  <option value="Direct Inquiry" ${isEdit && (existingOrder.source === 'Direct Inquiry' || existingOrder.source === 'Phone Call') ? 'selected' : ''}>📞 Direct Inquiry / Phone</option>
                  <option value="Direct Referral" ${isEdit && (existingOrder.source === 'Direct Referral' || existingOrder.source === 'Relative') ? 'selected' : ''}>🤝 Direct Referral</option>
                  <option value="Bespoke Studio" ${isEdit && existingOrder.source === 'Bespoke Studio' ? 'selected' : ''}>✂️ Bespoke Custom</option>
                </select>
              </div>

              <div class="form-group">
                <label>Current Status</label>
                <select id="formOrderStatus" class="form-control">
                  <option value="pending" ${isEdit && existingOrder.status === 'pending' ? 'selected' : ''}>⏳ Pending Crafting</option>
                  <option value="ready" ${isEdit && existingOrder.status === 'ready' ? 'selected' : ''}>✨ Ready to Ship</option>
                  <option value="shipped" ${isEdit && existingOrder.status === 'shipped' ? 'selected' : ''}>🚚 Shipped</option>
                  <option value="delivered" ${isEdit && existingOrder.status === 'delivered' ? 'selected' : ''}>✓ Delivered</option>
                  <option value="cancelled" ${isEdit && existingOrder.status === 'cancelled' ? 'selected' : ''}>✕ Cancelled</option>
                </select>
              </div>

              <div class="form-group">
                <label>Payment Mode</label>
                <select id="formPaymentMethod" class="form-control">
                  <option value="UPI / Bank Transfer" ${isEdit && (existingOrder.paymentMethod === 'UPI / Bank Transfer' || existingOrder.paymentMethod === 'UPI') ? 'selected' : ''}>UPI (GPay / PhonePe)</option>
                  <option value="Bank Transfer" ${isEdit && existingOrder.paymentMethod === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer (NEFT / IMPS)</option>
                  <option value="Card" ${isEdit && existingOrder.paymentMethod === 'Card' ? 'selected' : ''}>Credit / Debit Card</option>
                  <option value="COD" ${isEdit && existingOrder.paymentMethod === 'COD' ? 'selected' : ''}>Cash on Delivery</option>
                </select>
              </div>

              <!-- 2. CUSTOMER INFORMATION (RELATIONAL) -->
              <div class="order-form-section-title">2. Customer Details &amp; Shipping Address (Relational)</div>

              <div class="form-group order-form-full">
                <label style="display: flex; align-items: center; justify-content: space-between;">
                  <span>👤 Link to Customer (Relational Lookup)</span>
                  <span style="font-size: 0.72rem; color: var(--admin-text-muted); font-weight: 500;">Select existing customer to auto-fill</span>
                </label>
                <select id="formCustomerSelect" class="form-control" onchange="handleCustomerSelectChange(this)">
                  <option value="">-- Choose Existing Customer or Enter New Below --</option>
                  ${customerOptions.map(c => `
                    <option value="${c.id}" data-name="${escapeHtml(c.name)}" data-phone="${escapeHtml(c.phone || '')}" data-email="${escapeHtml(c.email || '')}" data-city="${escapeHtml(c.city || '')}" data-state="${escapeHtml(c.state || '')}" data-address="${escapeHtml(c.address || '')}" data-pincode="${escapeHtml(c.pincode || '')}" ${isEdit && (existingOrder.customerId === c.id || existingOrder.customerName === c.name) ? 'selected' : ''}>
                      ${escapeHtml(c.name)} ${c.phone ? '• ' + c.phone : ''} (${c.ordersCount || 1} orders)
                    </option>
                  `).join('')}
                </select>
              </div>

              <div class="form-group">
                <label>Customer Full Name *</label>
                <input type="text" id="formCustomerName" class="form-control" placeholder="e.g. Aarushi Sengupta" value="${isEdit ? escapeHtml(existingOrder.customerName || '') : ''}" required>
              </div>

              <div class="form-group">
                <label>Phone / WhatsApp Number</label>
                <input type="text" id="formCustomerPhone" class="form-control" placeholder="+91 98301 22345" value="${isEdit ? escapeHtml(existingOrder.customerPhone || '') : ''}">
              </div>

              <div class="form-group">
                <label>Customer Email</label>
                <input type="email" id="formCustomerEmail" class="form-control" placeholder="customer@gmail.com" value="${isEdit ? escapeHtml(existingOrder.customerEmail || '') : ''}">
              </div>

              <div class="form-group">
                <label>City &amp; State</label>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                  <input type="text" id="formCity" class="form-control" placeholder="City" value="${isEdit ? escapeHtml(existingOrder.city || '') : ''}">
                  <input type="text" id="formState" class="form-control" placeholder="State" value="${isEdit ? escapeHtml(existingOrder.state || '') : ''}">
                </div>
              </div>

              <div class="form-group order-form-full">
                <label>Full Delivery Street Address</label>
                <textarea id="formAddress" class="form-control" rows="2" placeholder="House / Flat #, Street, Locality...">${isEdit ? escapeHtml(existingOrder.address || '') : ''}</textarea>
              </div>

              <div class="form-group">
                <label>PIN / Postal Code</label>
                <input type="text" id="formPincode" class="form-control" placeholder="e.g. 700029" value="${isEdit ? escapeHtml(existingOrder.pincode || '') : ''}">
              </div>

              <!-- 3. ORDERED BAG & ITEM PRICING -->
              <div class="order-form-section-title">3. Handbag Selection &amp; Item Pricing</div>

              <div class="form-group order-form-full">
                <label style="display: flex; justify-content: space-between; align-items: center;">
                  <span>👜 Select Handcrafted Bag Weave *</span>
                  <span id="bagEditionBadge" style="font-size: 0.72rem; color: #16A34A; font-weight: 600; display: ${activeFirstItem && !isCustomWeave ? 'inline-block' : 'none'}; background: #DCFCE7; padding: 0.15rem 0.45rem; border-radius: 4px; border: 1px solid #86EFAC;">
                    ✨ ${escapeHtml(initialItemEdition)} Edition
                  </span>
                </label>
                <select id="formItemSelect" class="form-control" onchange="handleBagSelectChange(this)">
                  <option value="">-- Choose from Studio Catalogue --</option>
                  ${allBags.map(b => `
                    <option value="${b.id}" data-name="${escapeHtml(b.name)}" data-tier="${b.tier || 'Luxe'}" data-price="${b.price || 2990}" data-image="${b.image || ''}" ${activeFirstItem && activeFirstItem.name.toLowerCase() === b.name.toLowerCase() ? 'selected' : ''}>
                      ${escapeHtml(b.name)} (${(b.tier || 'LUXE').toUpperCase()} Edition) — ₹${Number(b.price || 2990).toLocaleString('en-IN')}
                    </option>
                  `).join('')}
                  <option value="__custom__" ${isCustomWeave ? 'selected' : ''}>✂️ Custom / Bespoke Weave (Enter Manually)...</option>
                </select>
              </div>

              <!-- Hidden inputs so bag name and edition are tracked cleanly without redundant visible text inputs -->
              <input type="hidden" id="formItemName" value="${escapeHtml(initialItemName)}">
              <input type="hidden" id="formItemEdition" value="${escapeHtml(initialItemEdition)}">

              <!-- Custom Weave manual fields, ONLY revealed if user chooses 'Custom / Bespoke Weave' -->
              <div id="customWeaveRow" class="order-form-full" style="display: ${isCustomWeave ? 'grid' : 'none'}; grid-template-columns: 1.2fr 1fr; gap: 0.75rem; background: #FAF8F5; padding: 0.85rem; border-radius: 8px; border: 1px dashed #D6CEBE; margin-bottom: 0.25rem;">
                <div class="form-group" style="margin-bottom: 0;">
                  <label style="font-size: 0.78rem;">Custom Bag / Weave Name *</label>
                  <input type="text" id="customItemNameInput" class="form-control" placeholder="e.g. Sambalpuri Silk Ikat Hobo" value="${isCustomWeave ? escapeHtml(initialItemName) : ''}" oninput="document.getElementById('formItemName').value = this.value">
                </div>
                <div class="form-group" style="margin-bottom: 0;">
                  <label style="font-size: 0.78rem;">Custom Edition Tier</label>
                  <select id="customItemEditionInput" class="form-control" onchange="document.getElementById('formItemEdition').value = this.value">
                    <option value="Luxe" ${initialItemEdition === 'Luxe' ? 'selected' : ''}>✨ Luxe Edition</option>
                    <option value="Premium" ${initialItemEdition === 'Premium' ? 'selected' : ''}>🌿 Premium Edition</option>
                    <option value="Basic" ${initialItemEdition === 'Basic' ? 'selected' : ''}>👜 Basic Edition</option>
                    <option value="Bespoke" ${initialItemEdition === 'Bespoke' ? 'selected' : ''}>✂️ Bespoke Heritage</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label>Bag Unit Price (₹) *</label>
                <input type="number" id="formBagPrice" class="form-control" placeholder="2990" value="${initialItemPrice}" min="0" oninput="recalcOrderTotal()" required>
              </div>

              <div class="form-group">
                <label>Quantity</label>
                <input type="number" id="formItemQty" class="form-control" placeholder="1" min="1" value="${initialQty}" oninput="recalcOrderTotal()" required>
              </div>

              <div class="form-group">
                <label>Payment Status</label>
                <select id="formPaymentStatus" class="form-control">
                  <option value="Paid" ${isEdit && existingOrder.paymentStatus === 'Paid' ? 'selected' : ''}>✓ Paid</option>
                  <option value="Pending" ${isEdit && existingOrder.paymentStatus === 'Pending' ? 'selected' : ''}>⏳ Pending</option>
                </select>
              </div>

              <!-- 4. SHIPPING, COURIER & SHIPPING COST -->
              <div class="order-form-section-title">4. Shipping, Courier &amp; Delivery Cost</div>

              <div class="form-group">
                <label>Courier Partner</label>
                <select id="formCourier" class="form-control" onchange="autoFillFormTrackingUrl()">
                  <option value="">-- Not Assigned Yet --</option>
                  <option value="Delhivery" ${isEdit && existingOrder.courier === 'Delhivery' ? 'selected' : ''}>Delhivery Express</option>
                  <option value="Blue Dart" ${isEdit && existingOrder.courier === 'Blue Dart' ? 'selected' : ''}>Blue Dart Express</option>
                  <option value="DTDC" ${isEdit && existingOrder.courier === 'DTDC' ? 'selected' : ''}>DTDC Courier</option>
                  <option value="India Post" ${isEdit && existingOrder.courier === 'India Post' ? 'selected' : ''}>India Post (Speed Post)</option>
                  <option value="Shiprocket" ${isEdit && existingOrder.courier === 'Shiprocket' ? 'selected' : ''}>Shiprocket</option>
                  <option value="DHL Express" ${isEdit && existingOrder.courier === 'DHL Express' ? 'selected' : ''}>DHL Express International</option>
                  <option value="FedEx" ${isEdit && existingOrder.courier === 'FedEx' ? 'selected' : ''}>FedEx</option>
                </select>
              </div>

              <div class="form-group">
                <label>Shipping / Courier Cost (₹)</label>
                <input type="number" id="formShippingCost" class="form-control" placeholder="0" min="0" value="${initialShipCost}" oninput="recalcOrderTotal()">
                <span style="font-size: 0.72rem; color: var(--admin-text-muted);">Enter 0 for Free Studio Shipping</span>
              </div>

              <div class="form-group">
                <label>Tracking / AWB #</label>
                <input type="text" id="formTrackingNumber" class="form-control" placeholder="e.g. BD982736410IN" value="${isEdit ? escapeHtml(existingOrder.trackingNumber || '') : ''}" oninput="autoFillFormTrackingUrl()">
              </div>

              <div class="form-group">
                <label>Dispatch / Shipping Date</label>
                <input type="date" id="formShippingDate" class="form-control" value="${isEdit ? (existingOrder.shippingDate || '') : ''}">
              </div>

              <div class="form-group order-form-full">
                <label>Live Tracking Web Link</label>
                <input type="url" id="formTrackingUrl" class="form-control" placeholder="https://..." value="${isEdit ? escapeHtml(existingOrder.trackingUrl || '') : ''}">
              </div>

              <!-- Live Total Order Amount Calculation Card -->
              <div class="form-group order-form-full" style="background: #FDFBF7; border: 1.5px solid var(--admin-border, #E2D9CC); border-radius: 8px; padding: 0.85rem 1rem; margin-top: 0.25rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                  <div>
                    <div style="font-weight: 700; color: #1C1917; font-size: 0.92rem;">Total Order Amount (₹) *</div>
                    <div id="totalCalcBreakdown" style="font-size: 0.78rem; color: var(--admin-text-muted); margin-top: 0.15rem;">
                      ₹${(initialItemPrice * initialQty).toLocaleString('en-IN')} (bag x${initialQty}) + ₹${initialShipCost.toLocaleString('en-IN')} (shipping) = ₹${initialTotal.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style="display: flex; align-items: center; gap: 0.4rem;">
                    <span style="font-size: 1.1rem; font-weight: 700; color: var(--admin-primary, #8B1E2B);">₹</span>
                    <input type="number" id="formTotalPrice" class="form-control" style="width: 140px; font-weight: 800; font-size: 1.05rem; text-align: right; color: var(--admin-primary, #8B1E2B);" value="${initialTotal}" required>
                  </div>
                </div>
              </div>

              <!-- 5. GIFT MESSAGE & NOTES -->
              <div class="order-form-section-title">5. Notes &amp; Artisan Gift Card</div>

              <div class="form-group order-form-full">
                <label>Personalized Gift Message (to be hand-written on card)</label>
                <textarea id="formGiftMessage" class="form-control" rows="2" placeholder="Dear Maa, Happy Birthday...">${isEdit ? escapeHtml(existingOrder.giftMessage || '') : ''}</textarea>
              </div>

              <div class="form-group order-form-full">
                <label>Internal Studio Notes (Private)</label>
                <input type="text" id="formNotes" class="form-control" placeholder="Weaver: Arjun Meher, Crimson batch #4" value="${isEdit ? escapeHtml(existingOrder.notes || '') : ''}">
              </div>

            </div>

            <div class="modal-footer" style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--admin-border);">
              <button type="button" class="admin-btn admin-btn-outline" onclick="closeOrderEditModal()">Cancel</button>
              <button type="submit" class="admin-btn admin-btn-primary">
                ✓ ${isEdit ? 'Save Changes' : 'Create Order'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  let existing = document.getElementById('orderEditModalContainer');
  if (!existing) {
    existing = document.createElement('div');
    existing.id = 'orderEditModalContainer';
    document.body.appendChild(existing);
  }
  existing.innerHTML = html;
}

function handleCustomerSelectChange(select) {
  const opt = select.options[select.selectedIndex];
  if (!opt || !opt.value) return;

  const name = opt.getAttribute('data-name');
  const phone = opt.getAttribute('data-phone');
  const email = opt.getAttribute('data-email');
  const city = opt.getAttribute('data-city');
  const state = opt.getAttribute('data-state');
  const address = opt.getAttribute('data-address');
  const pincode = opt.getAttribute('data-pincode');

  if (name) document.getElementById('formCustomerName').value = name;
  if (phone) document.getElementById('formCustomerPhone').value = phone;
  if (email) document.getElementById('formCustomerEmail').value = email;
  if (city) document.getElementById('formCity').value = city;
  if (state) document.getElementById('formState').value = state;
  if (address) document.getElementById('formAddress').value = address;
  if (pincode) document.getElementById('formPincode').value = pincode;
}

function recalcOrderTotal() {
  const bagPrice = Number(document.getElementById('formBagPrice')?.value) || 0;
  const qty = Number(document.getElementById('formItemQty')?.value) || 1;
  const shipCost = Number(document.getElementById('formShippingCost')?.value) || 0;
  const subtotal = bagPrice * qty;
  const total = subtotal + shipCost;

  const totalInput = document.getElementById('formTotalPrice');
  if (totalInput) totalInput.value = total;

  const breakdown = document.getElementById('totalCalcBreakdown');
  if (breakdown) {
    breakdown.textContent = `₹${subtotal.toLocaleString('en-IN')} (bag x${qty}) + ₹${shipCost.toLocaleString('en-IN')} (shipping) = ₹${total.toLocaleString('en-IN')}`;
  }
}

function handleBagSelectChange(select) {
  const opt = select.options[select.selectedIndex];
  if (!opt || !opt.value) return;

  const customRow = document.getElementById('customWeaveRow');
  const badge = document.getElementById('bagEditionBadge');

  if (opt.value === '__custom__') {
    if (customRow) customRow.style.display = 'grid';
    if (badge) badge.style.display = 'none';
    const customName = document.getElementById('customItemNameInput')?.value || 'Custom Handcrafted Bag';
    const customTier = document.getElementById('customItemEditionInput')?.value || 'Bespoke';
    document.getElementById('formItemName').value = customName;
    document.getElementById('formItemEdition').value = customTier;
    return;
  }

  if (customRow) customRow.style.display = 'none';

  const name = opt.getAttribute('data-name');
  const tier = opt.getAttribute('data-tier') || 'Luxe';
  const price = Number(opt.getAttribute('data-price')) || 2990;

  if (name) document.getElementById('formItemName').value = name;
  if (tier) document.getElementById('formItemEdition').value = tier;
  if (badge) {
    badge.textContent = `✨ ${tier} Edition`;
    badge.style.display = 'inline-block';
  }

  const bagPriceInput = document.getElementById('formBagPrice');
  if (bagPriceInput) bagPriceInput.value = price;

  recalcOrderTotal();
}

function autoFillFormTrackingUrl() {
  const courier = document.getElementById('formCourier')?.value;
  const awb = document.getElementById('formTrackingNumber')?.value.trim();
  const urlInput = document.getElementById('formTrackingUrl');
  if (courier && awb && COURIER_TRACKING_URLS[courier] && urlInput && !urlInput.value) {
    urlInput.value = COURIER_TRACKING_URLS[courier](awb);
  }
}

function closeOrderEditModal() {
  const container = document.getElementById('orderEditModalContainer');
  if (container) container.innerHTML = '';
}

function handleOrderFormSubmit(e, existingId) {
  e.preventDefault();

  const id = document.getElementById('formOrderId').value.trim() || `SBK-${Date.now().toString().slice(-4)}`;
  const date = document.getElementById('formOrderDate').value;
  const source = document.getElementById('formOrderSource').value;
  const status = document.getElementById('formOrderStatus').value;

  const customerName = document.getElementById('formCustomerName').value.trim();
  const customerPhone = document.getElementById('formCustomerPhone').value.trim();
  const customerEmail = document.getElementById('formCustomerEmail').value.trim();
  const city = document.getElementById('formCity').value.trim();
  const state = document.getElementById('formState').value.trim();
  const address = document.getElementById('formAddress').value.trim();
  const pincode = document.getElementById('formPincode').value.trim();

  const itemName = document.getElementById('formItemName').value.trim() || 'Handcrafted Bag';
  const itemEdition = document.getElementById('formItemEdition').value || 'Luxe';
  const bagPrice = Number(document.getElementById('formBagPrice')?.value) || 2990;
  const qty = Number(document.getElementById('formItemQty')?.value) || 1;
  const shippingCost = Number(document.getElementById('formShippingCost')?.value) || 0;
  const totalPrice = Number(document.getElementById('formTotalPrice')?.value) || ((bagPrice * qty) + shippingCost);
  const paymentMethod = document.getElementById('formPaymentMethod').value;
  const paymentStatus = document.getElementById('formPaymentStatus').value;

  const courier = document.getElementById('formCourier').value;
  const trackingNumber = document.getElementById('formTrackingNumber').value.trim();
  const trackingUrl = document.getElementById('formTrackingUrl').value.trim();
  const shippingDate = document.getElementById('formShippingDate').value;

  const giftMessage = document.getElementById('formGiftMessage').value.trim();
  const notes = document.getElementById('formNotes').value.trim();

  // Find image from prints list if available
  const bagMatch = (window.AdminState.printsList || []).find(p => p.name.toLowerCase() === itemName.toLowerCase())
                || (window.AdminState.otherProductsList || []).find(p => p.name.toLowerCase() === itemName.toLowerCase());
  const itemImage = bagMatch ? bagMatch.image : 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/brand_logo.jpg';

  const customerSelect = document.getElementById('formCustomerSelect');
  const selectedCustId = customerSelect ? customerSelect.value : '';
  const customerId = selectedCustId || makeCustomerId(customerName, customerPhone);

  const orderData = {
    id,
    customerId,
    date,
    source,
    status,
    customerName,
    customerPhone,
    customerEmail,
    city,
    state,
    address,
    pincode,
    items: [
      {
        id: bagMatch ? bagMatch.id : 'custom-bag',
        name: itemName,
        edition: itemEdition,
        price: bagPrice,
        qty: qty,
        image: itemImage
      }
    ],
    shippingCost,
    totalAmount: totalPrice,
    paymentMethod,
    paymentStatus,
    courier,
    trackingNumber,
    trackingUrl,
    shippingDate,
    giftMessage,
    notes
  };

  if (existingId) {
    const idx = window.AdminState.ordersList.findIndex(o => o.id === existingId);
    if (idx !== -1) {
      window.AdminState.ordersList[idx] = orderData;
    }
  } else {
    // Add to front of list
    window.AdminState.ordersList.unshift(orderData);
  }

  closeOrderEditModal();
  saveOrdersData();
  renderOrdersTab();

  if (typeof showToast === 'function') {
    showToast(`✓ Order ${id} saved successfully!`);
  }
}

// Delete Order
function deleteOrder(orderId) {
  if (!confirm(`Are you sure you want to delete order ${orderId}? This cannot be undone.`)) return;

  window.AdminState.ordersList = window.AdminState.ordersList.filter(o => o.id !== orderId);
  saveOrdersData();
  renderOrdersTab();

  if (typeof showToast === 'function') {
    showToast(`✓ Order ${orderId} removed`);
  }
}

// Export Orders to CSV
function exportOrdersToCSV() {
  const orders = window.AdminState.ordersList || [];
  if (orders.length === 0) {
    alert("No orders to export.");
    return;
  }

  const headers = [
    "Order ID", "Date", "Status", "Source", "Customer Name", "Phone", "Email",
    "Address", "City", "State", "PIN Code", "Item Name", "Edition", "Item Price (INR)", "Quantity", "Shipping Cost (INR)", "Total Amount (INR)",
    "Payment Method", "Payment Status", "Courier", "Tracking Number", "Tracking URL",
    "Shipping Date", "Gift Message", "Notes"
  ];

  const rows = orders.map(o => {
    const item = (o.items && o.items[0]) ? o.items[0] : {};
    return [
      `"${o.id}"`,
      `"${o.date || ''}"`,
      `"${o.status || ''}"`,
      `"${o.source || ''}"`,
      `"${(o.customerName || '').replace(/"/g, '""')}"`,
      `"${(o.customerPhone || '').replace(/"/g, '""')}"`,
      `"${(o.customerEmail || '').replace(/"/g, '""')}"`,
      `"${(o.address || '').replace(/"/g, '""')}"`,
      `"${(o.city || '').replace(/"/g, '""')}"`,
      `"${(o.state || '').replace(/"/g, '""')}"`,
      `"${(o.pincode || '').replace(/"/g, '""')}"`,
      `"${(item.name || '').replace(/"/g, '""')}"`,
      `"${item.edition || ''}"`,
      item.price || 0,
      item.qty || 1,
      o.shippingCost || 0,
      o.totalAmount || 0,
      `"${o.paymentMethod || ''}"`,
      `"${o.paymentStatus || ''}"`,
      `"${o.courier || ''}"`,
      `"${o.trackingNumber || ''}"`,
      `"${o.trackingUrl || ''}"`,
      `"${o.shippingDate || ''}"`,
      `"${(o.giftMessage || '').replace(/"/g, '""')}"`,
      `"${(o.notes || '').replace(/"/g, '""')}"`
    ].join(',');
  });

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `sambalke-orders-${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
