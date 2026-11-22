/**
 * SambalKe Studio Manager — Global State & Shared Utility Functions
 */

const VERCEL_BLOB_BASE = 'https://svmvajktxq5173vq.public.blob.vercel-storage.com';

// Central State Object
window.AdminState = {
  printsList: [],
  otherProductsList: [],
  activeItem: null,
  activeCategoryFilter: 'all',
  searchQuery: '',
  editionPricing: {
    luxe: { name: 'Luxe', emoji: '✨', tagline: 'Luxe • 20% Rich Ikat Weave', price: 2990, originalPrice: 3590 },
    premium: { name: 'Premium', emoji: '🌿', tagline: 'Premium Handloom Collection', price: 2490, originalPrice: 2990 }
  },
  storefrontSettings: {
    announcementEnabled: true,
    announcementText: "✨ Handcrafted in Odisha • Free Express Shipping Across India • 100% Pure Silk & Cotton",
    announcementLink: "#catalogue",
    heroHeadline: "Artisan Heritage, Woven for Tomorrow",
    heroSubhead: "Limited edition Ikat & Bandha handbags handcrafted by master weavers of Western Odisha.",
    contactPhone: "+91 98765 43210",
    contactEmail: "care@sambalke.com",
    instagramHandle: "@sambalke.official"
  },
  mediaList: [],
  activeTab: 'products',
  dbStatus: 'checking',
  lastSyncTime: null
};

// Aliases for seamless backward compatibility with existing inline callers
Object.defineProperty(window, 'printsList', {
  get() { return window.AdminState.printsList; },
  set(v) { window.AdminState.printsList = v; }
});
Object.defineProperty(window, 'otherProductsList', {
  get() { return window.AdminState.otherProductsList; },
  set(v) { window.AdminState.otherProductsList = v; }
});
Object.defineProperty(window, 'activeItem', {
  get() { return window.AdminState.activeItem; },
  set(v) { window.AdminState.activeItem = v; }
});
Object.defineProperty(window, 'activeCategoryFilter', {
  get() { return window.AdminState.activeCategoryFilter; },
  set(v) { window.AdminState.activeCategoryFilter = v; }
});
Object.defineProperty(window, 'searchQuery', {
  get() { return window.AdminState.searchQuery; },
  set(v) { window.AdminState.searchQuery = v; }
});
Object.defineProperty(window, 'editionPricing', {
  get() { return window.AdminState.editionPricing; },
  set(v) { window.AdminState.editionPricing = v; }
});

/**
 * Resolves any relative or legacy image path to the permanent Vercel Blob CDN URL
 */
function resolveCdnUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (url.startsWith('images/')) return `${VERCEL_BLOB_BASE}/${url}`;
  if (url.startsWith('/images/')) return `${VERCEL_BLOB_BASE}${url}`;
  return url;
}

/**
 * Sanitizes all image fields on a product item
 */
function sanitizeProductItemImages(item) {
  if (!item) return;
  if (item.image) item.image = resolveCdnUrl(item.image);
  if (item.swatch) item.swatch = resolveCdnUrl(item.swatch);
  if (item.motifArt) item.motifArt = resolveCdnUrl(item.motifArt);
  if (Array.isArray(item.gallery)) {
    item.gallery = item.gallery.map(img => resolveCdnUrl(img));
  }
}

/**
 * Normalizes editionPricing to ensure every tier has valid required attributes
 */
function normalizeEditionPricing() {
  let ep = window.AdminState.editionPricing;
  if (!ep || typeof ep !== 'object' || Object.keys(ep).length === 0) {
    window.AdminState.editionPricing = {
      luxe: { name: 'Luxe', emoji: '✨', tagline: 'Luxe • 20% Rich Ikat Weave', price: 2990, originalPrice: 3590 },
      premium: { name: 'Premium', emoji: '🌿', tagline: 'Premium Handloom Collection', price: 2490, originalPrice: 2990 }
    };
    ep = window.AdminState.editionPricing;
  }

  Object.entries(ep).forEach(([k, t]) => {
    if (!t.name) t.name = k.charAt(0).toUpperCase() + k.slice(1);
    if (!t.emoji) t.emoji = '🏷️';
    if (!t.tagline) t.tagline = t.note || `${t.name} Handloom Collection`;
    if (typeof t.price !== 'number') t.price = parseFloat(t.price) || 2990;
    if (typeof t.originalPrice !== 'number') t.originalPrice = parseFloat(t.originalPrice) || Math.round(t.price * 1.2);
  });
}
