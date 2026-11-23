/**
 * SambalKe Studio Manager — Global State & Shared Utility Functions
 */

const VERCEL_BLOB_BASE = 'https://6hfax9z8veommp0v.public.blob.vercel-storage.com';

// Central State Object
window.AdminState = {
  ordersList: [],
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
    heroCtaSecondaryLink: "#reels",
    sections: [
      { id: 'announcement', name: 'Top Announcement Bar', icon: '📢', visible: true, tag: 'Header' },
      { id: 'hero', name: 'Hero Banner & Headline', icon: '✨', visible: true, tag: 'Hero' },
      { id: 'collection', name: 'Everyday Crescent Studio', icon: '👜', visible: true, tag: 'Studio' },
      { id: 'other-products', name: 'Beyond Crescent: Complete Catalogue', icon: '🎒', visible: true, tag: 'Catalogue' },
      { id: 'bespoke-banner', name: 'Bespoke Artisan Customization Banner', icon: '✂️', visible: true, tag: 'Custom' },
      { id: 'heritage', name: 'Brand Story & Name Heritage', icon: '📜', visible: true, tag: 'Brand Lore' },
      { id: 'artisans', name: 'Master Artisans & Weavers Showcase', icon: '🧵', visible: true, tag: 'Artisans' },
      { id: 'craft-process', name: 'Loom to Luxury Craft Stages', icon: '⚙️', visible: true, tag: 'Process' },
      { id: 'reviews', name: 'Customer Testimonials (Carried by Women)', icon: '⭐', visible: true, tag: 'Social Proof' },
      { id: 'ig-feed', name: 'Live Instagram Feed & Community', icon: '📸', visible: true, tag: 'Community' },
      { id: 'gratitude', name: 'A Story Woven in Tradition (Brand Card)', icon: '💌', visible: true, tag: 'Story' },
      { id: 'reels', name: 'Trending Reels & Cultural Drops', icon: '🎬', visible: true, tag: 'Engagement' },
      { id: 'faq', name: 'Frequently Asked Questions (Care & FAQ)', icon: '❓', visible: true, tag: 'Support' }
    ]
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
    supportEmail: "info@sambalke.com",
    instagramHandle: "@sambal.ke",
    instagramUrl: "https://www.instagram.com/sambal.ke/",
    studioHours: "Mon - Sat: 10:00 AM - 7:00 PM IST",
    atelierCity: "Bargarh & Bhubaneswar, Odisha, India",
    trustBadge1: "100% Certified Authentic Handloom",
    trustBadge2: "Fair Wages Direct to Artisan Families",
    trustBadge3: "Dispatched within 24-48 Hours",
    artisans: [
      {
        id: "artisan-1",
        name: "Master Weaver Arjun Meher",
        village: "Barpali, Bargarh",
        craft: "Passapalli & Konark Double Ikat",
        experience: "34 Years on Loom",
        photo: "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/categories/cat_tote_bag.jpg",
        quote: "Our threads carry 800 years of Odisha history. Every pass of the shuttle is a prayer for beauty and endurance."
      },
      {
        id: "artisan-2",
        name: "Sanju & Ramesh Meher",
        village: "Bhatli, Western Odisha",
        craft: "Natural Vegetable Dyeing & Bandha Kala",
        experience: "28 Years on Loom",
        photo: "https://6hfax9z8veommp0v.public.blob.vercel-storage.com/images/categories/cat_shoulder_bag.jpg",
        quote: "We tie and dye every thread by hand before it touches the loom. No two bags are ever 100% identical."
      }
    ],
    craftSteps: [
      {
        step: 1,
        title: "Yarn Selection & Reeling",
        desc: "Pure mulberry silk and high-twist combed cotton yarns are hand-reeled for structural longevity."
      },
      {
        step: 2,
        title: "Mathematical Bandha Tie-Dye",
        desc: "Yarns are bound with precision resist wraps and dipped in rich vat dyes, creating patterns directly in thread."
      },
      {
        step: 3,
        title: "Wooden Pit Loom Weaving",
        desc: "Master artisans align warp and weft millimeter-by-millimeter. Motifs are woven into the fabric's core."
      },
      {
        step: 4,
        title: "Architectural Bag Tailoring",
        desc: "Reinforced structured base, water-resistant interior lining, and solid antique brass YKK zips."
      }
    ],
    faqs: [
      {
        id: "faq-1",
        q: "How do I clean and care for my Sambalpuri Handloom Bag?",
        a: "Spot clean gently with a damp cotton cloth and mild cleanser. For deep restoration, professional dry cleaning is recommended. Store in your complimentary dust bag away from direct sunlight."
      },
      {
        id: "faq-2",
        q: "Are these authentic handloom weaves or digital prints?",
        a: "100% authentic hand-woven Sambalpuri Bandha (Ikat) crafted on traditional wooden pit looms by master weaver communities in Bargarh, Western Odisha."
      },
      {
        id: "faq-3",
        q: "What are your shipping timelines across India?",
        a: "Ready pieces dispatch within 24–48 hours. Express courier delivers across metropolitan cities in 2–4 business days, and rest of India in 4–6 business days."
      },
      {
        id: "faq-4",
        q: "Can I place a customized corporate or festive gift order?",
        a: "Yes! We craft bespoke gift hampers, corporate artisan sets, and personalized monogramming for bulk orders. Contact us directly on WhatsApp."
      }
    ]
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
 * Escapes HTML characters to prevent XSS and rendering errors
 */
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
