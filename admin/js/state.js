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
    announcementLink: "#collection",
    announcementTheme: "maroon",
    marqueeText: "✨ Pure Mulberry Silk • 100% Hand-tied Bandha • Master Weavers of Bargarh • Worldwide Delivery • Sustainable Artisan Fashion",
    heroBadge: "Odisha Handloom Heritage",
    heroHeadline: "Artisan Heritage, Woven for Tomorrow",
    heroSubhead: "Limited edition Ikat & Bandha handbags handcrafted by master weavers of Western Odisha.",
    heroCtaPrimaryText: "Explore Weaves →",
    heroCtaPrimaryLink: "#collection",
    heroCtaSecondaryText: "Watch Reels 🎬",
    heroCtaSecondaryLink: "#reels"
  },
  reelsList: [],
  brandContent: {
    storyHeading: "The Story Behind the Name: SambalKe",
    storyLead: "A playful yet profound confluence of two identities: \"Sambal\" honoring the historic Sambalpuri Bandha heritage of Odisha, and \"Sambhal Ke\" — the gentle reminder to cherish, carry with pride, and handle with enduring love.",
    point1Title: "Bandha Kala (Double Ikat)",
    point1Desc: "Unlike surface prints, the threads are tie-dyed in intricate mathematical calculations prior to weaving. The colors and motifs become part of the fabric's soul — they never fade.",
    point2Title: "Sacred Motifs of Western Odisha",
    point2Desc: "From the checkered Passapalli (representing ancient royal game courts) to the Konark Chakra (the Wheel of the Sun Temple) and temple spires (Kumbha).",
    point3Title: "Fulfilling an Artisan's Dream",
    point3Desc: "Every bag you carry directly funds generational weaver families in Bargarh, ensuring this 800-year-old Indian artistic marvel thrives in the modern global era.",
    originLocation: "Bargarh, Western Odisha",
    originNote: "Known as the premier handloom hub of India. Every metre requires up to 14 days of tie-and-dye preparation.",
    whatsappNumber: "918971188019",
    whatsappGreeting: "Hi SambalKe Studio! 👋 I'm browsing your website and had a question about ordering a handcrafted bag.",
    supportEmail: "care@sambalke.com",
    instagramHandle: "@sambal.ke",
    instagramUrl: "https://www.instagram.com/sambal.ke/",
    studioHours: "Mon - Sat: 10:00 AM - 7:00 PM IST",
    atelierCity: "Bargarh & Bhubaneswar, Odisha, India",
    trustBadge1: "100% Certified Authentic Handloom",
    trustBadge2: "Fair Wages Direct to Artisan Families",
    trustBadge3: "Dispatched within 24-48 Hours"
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
