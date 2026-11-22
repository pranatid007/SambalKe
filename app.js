// ==========================================================================
// SambalKe Official Application Logic
// ==========================================================================

const VERCEL_BLOB_BASE = 'https://svmvajktxq5173vq.public.blob.vercel-storage.com';

function resolveCdnUrl(url) {
  if (!url || typeof url !== 'string') return `${VERCEL_BLOB_BASE}/images/brand_logo.jpg`;
  if (url.startsWith('images/')) return `${VERCEL_BLOB_BASE}/${url}`;
  return url;
}

function sanitizeProductItemImages(item) {
  if (!item) return item;
  if (item.image) item.image = resolveCdnUrl(item.image);
  if (item.swatch) item.swatch = resolveCdnUrl(item.swatch);
  if (item.views) {
    if (item.views.studio) item.views.studio = resolveCdnUrl(item.views.studio);
    if (item.views.front) item.views.front = resolveCdnUrl(item.views.front);
    if (item.views.back) item.views.back = resolveCdnUrl(item.views.back);
    if (item.views.side) item.views.side = resolveCdnUrl(item.views.side);
    if (item.views.bottom) item.views.bottom = resolveCdnUrl(item.views.bottom);
  }
  return item;
}

let appEditionPricing = {
  luxe: { name: 'Luxe Edition', emoji: '✨', tagline: 'Luxe • 20% Rich Ikat Weave', price: 2990, originalPrice: 3590 },
  premium: { name: 'Premium Edition', emoji: '🌿', tagline: 'Premium Handloom Collection', price: 2490, originalPrice: 2990 }
};

// Check and apply custom admin overrides from localStorage if available
function checkAdminOverrides() {
  try {
    const customPricing = localStorage.getItem('sambalke_edition_pricing');
    if (customPricing) {
      const parsedPricing = JSON.parse(customPricing);
      if (parsedPricing && typeof parsedPricing === 'object') {
        appEditionPricing = parsedPricing;
      }
    }
    const customPrints = localStorage.getItem('sambalke_custom_prints');
    if (customPrints && typeof PRINTS_DATA !== 'undefined') {
      const parsed = JSON.parse(customPrints);
      if (Array.isArray(parsed) && parsed.length > 0) {
        PRINTS_DATA.length = 0;
        parsed.forEach(p => {
          sanitizeProductItemImages(p);
          PRINTS_DATA.push(p);
        });
        localStorage.setItem('sambalke_custom_prints', JSON.stringify(PRINTS_DATA));
      }
    }
    const customOther = localStorage.getItem('sambalke_custom_other_products');
    if (customOther && typeof OTHER_PRODUCTS_DATA !== 'undefined') {
      const parsedOther = JSON.parse(customOther);
      if (Array.isArray(parsedOther) && parsedOther.length > 0) {
        OTHER_PRODUCTS_DATA.length = 0;
        parsedOther.forEach(p => {
          sanitizeProductItemImages(p);
          OTHER_PRODUCTS_DATA.push(p);
        });
        localStorage.setItem('sambalke_custom_other_products', JSON.stringify(OTHER_PRODUCTS_DATA));
      }
    }
    const customStorefront = localStorage.getItem('sambalke_storefront_settings');
    if (customStorefront) {
      const parsedStorefront = JSON.parse(customStorefront);
      if (parsedStorefront && Array.isArray(parsedStorefront.sections)) {
        let expanded = [];
        parsedStorefront.sections.forEach(sec => {
          if (sec.id === 'collection') {
            expanded.push({ id: 'collection', name: 'Everyday Crescent Studio', icon: '👜', visible: sec.visible !== false, tag: 'Studio' });
          } else if (sec.id === 'other-products') {
            expanded.push({ id: 'other-products', name: 'Beyond Crescent: Complete Catalogue', icon: '🎒', visible: sec.visible !== false, tag: 'Catalogue' });
            if (!parsedStorefront.sections.some(x => x.id === 'bespoke-banner')) {
              expanded.push({ id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: true, tag: 'Custom' });
            }
          } else if (sec.id === 'bespoke-banner') {
            expanded.push({ id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: sec.visible !== false, tag: 'Custom' });
          } else if (sec.id === 'heritage') {
            expanded.push({ id: 'heritage', name: 'Brand Story & Name Heritage', icon: '📜', visible: sec.visible !== false, tag: 'Brand Lore' });
            if (!parsedStorefront.sections.some(x => x.id === 'artisans')) {
              expanded.push({ id: 'artisans', name: 'Master Artisans & Weavers Showcase', icon: '🧵', visible: true, tag: 'Artisans' });
            }
            if (!parsedStorefront.sections.some(x => x.id === 'craft-process')) {
              expanded.push({ id: 'craft-process', name: 'Loom to Luxury Craft Stages', icon: '⚙️', visible: true, tag: 'Process' });
            }
          } else if (sec.id === 'artisans' || sec.id === 'craft-process') {
            expanded.push(sec);
          } else {
            expanded.push(sec);
          }
        });

        const gratSec = expanded.find(x => x.id === 'gratitude') || { id: 'gratitude', name: 'A Story Woven in Tradition (Brand Card)', icon: '💌', visible: true, tag: 'Story' };
        const reelsSec = expanded.find(x => x.id === 'reels') || { id: 'reels', name: 'Trending Reels & Cultural Drops', icon: '🎬', visible: true, tag: 'Engagement' };
        const faqSec = expanded.find(x => x.id === 'faq') || { id: 'faq', name: 'Frequently Asked Questions (Care & FAQ)', icon: '❓', visible: true, tag: 'Support' };
        expanded = expanded.filter(x => x.id !== 'gratitude' && x.id !== 'reels' && x.id !== 'faq');
        expanded.push(gratSec);
        expanded.push(reelsSec);
        expanded.push(faqSec);
        parsedStorefront.sections = expanded;
        localStorage.setItem('sambalke_storefront_settings', JSON.stringify(parsedStorefront));
      }
    }
  } catch (err) {
    console.warn("Could not load custom admin catalogue overrides", err);
  }
}
checkAdminOverrides();

let activeCategory = 'all';
let searchQuery = '';
let currentSort = 'featured';

let cart = [];
let wishlist = new Set();
let currentCurrency = 'INR';

// Gift Packaging State
let isGiftPackagingSelected = false;
let giftRecipient = '';
let giftMessage = '';

// Price Formatter supporting multiple currencies
function formatPrice(amountInInr) {
  const curr = (typeof CURRENCIES !== 'undefined' && CURRENCIES[currentCurrency]) 
    ? CURRENCIES[currentCurrency] 
    : { symbol: '₹', rate: 1 };

  if (currentCurrency === 'INR') {
    return `${curr.symbol}${amountInInr.toLocaleString('en-IN')}`;
  }
  const converted = Math.round(amountInInr * curr.rate);
  return `${curr.symbol}${converted.toLocaleString('en-US')}`;
}

// 20-Variant Silhouette x Motif Matrix: Keeps the Silhouette FIXED when changing colors!
const CONFIG_IMAGE_MATRIX = {
  "Crescent Hobo": {
    "Passapalli Red Velvet": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/prod_red_velvet.jpg",
    "Matcha Moss Green": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/prod_matcha.jpg",
    "Konark Heritage Wheel": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/crescent_konark.jpg",
    "Regal Bloom Fuchsia": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/prod_regal_bloom.jpg",
    "Blueberry Indigo Wheel": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/prod_blueberry.jpg"
  },
  "Konark Work Tote": {
    "Passapalli Red Velvet": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/tote_red_velvet.jpg",
    "Matcha Moss Green": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/tote_matcha.jpg",
    "Konark Heritage Wheel": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/prod_konark_tote.jpg",
    "Regal Bloom Fuchsia": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/tote_regal_bloom.jpg",
    "Blueberry Indigo Wheel": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/tote_blueberry.jpg"
  },
  "Festive Potli": {
    "Passapalli Red Velvet": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/prod_festive_potli.jpg",
    "Matcha Moss Green": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/potli_matcha.jpg",
    "Konark Heritage Wheel": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/potli_konark.jpg",
    "Regal Bloom Fuchsia": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/potli_regal_bloom.jpg",
    "Blueberry Indigo Wheel": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/potli_blueberry.jpg"
  },
  "Everyday Sling": {
    "Passapalli Red Velvet": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/sling_red_velvet.jpg",
    "Matcha Moss Green": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/sling_matcha.jpg",
    "Konark Heritage Wheel": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/sling_konark.jpg",
    "Regal Bloom Fuchsia": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/sling_regal_bloom.jpg",
    "Blueberry Indigo Wheel": "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/sling_blueberry.jpg"
  }
};

function getCustomConfigImage(silhouette, motif) {
  if (CONFIG_IMAGE_MATRIX[silhouette] && CONFIG_IMAGE_MATRIX[silhouette][motif]) {
    return CONFIG_IMAGE_MATRIX[silhouette][motif];
  }
  return "https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/prod_red_velvet.jpg";
}

// Bespoke Configurator State
let customConfig = {
  silhouette: 'Crescent Hobo',
  price: 2490,
  motif: 'Passapalli Red Velvet',
  color: '#965559',
  strap: 'Matching Handloom Bandha Strap',
  image: 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/prod_red_velvet.jpg'
};

// ==========================================================================
// Browser Cache & Cookie Persistence Helpers
// ==========================================================================
const STORAGE_KEYS = {
  FAVS: 'sambalke_favs',
  CART: 'sambalke_cart',
  CURRENCY: 'sambalke_currency'
};

function setCookie(name, value, days = 365) {
  try {
    const d = new Date();
    d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    const maxAge = `max-age=${days * 24 * 60 * 60}`;
    document.cookie = `${name}=${encodeURIComponent(value)};${expires};${maxAge};path=/;SameSite=Lax`;
  } catch (e) {
    console.warn("Cookie set error:", e);
  }
}

function getCookie(name) {
  try {
    const prefix = name + "=";
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      let c = cookies[i].trim();
      if (c.indexOf(prefix) === 0) {
        return decodeURIComponent(c.substring(prefix.length));
      }
    }
  } catch (e) {
    console.warn("Cookie get error:", e);
  }
  return "";
}

function saveState(key, value) {
  const strVal = typeof value === 'string' ? value : JSON.stringify(value);
  // 1. Browser LocalStorage (instant cache)
  try {
    localStorage.setItem(key, strVal);
  } catch (e) {
    console.warn("localStorage save error:", e);
  }
  // 2. Cookie (1 year persistence across browser sessions)
  setCookie(key, strVal, 365);
}

function loadState(key) {
  let val = null;
  // 1. Check LocalStorage
  try {
    const localVal = localStorage.getItem(key);
    if (localVal !== null && localVal !== undefined && localVal !== '') {
      val = localVal;
    }
  } catch (e) {}

  // 2. Fallback to Cookie if LocalStorage empty or unavailable
  if (!val) {
    const cookieVal = getCookie(key);
    if (cookieVal) {
      val = cookieVal;
      // Self-heal localStorage
      try {
        localStorage.setItem(key, val);
      } catch (e) {}
    }
  } else {
    // Refresh cookie
    setCookie(key, val, 365);
  }
  return val;
}

// ==========================================================================
// Universal Item Resolver: looks up full product metadata whether it's from
// PRODUCTS_DATA, a customized crescent-hobo from PRINTS_DATA, or a direct print ID.
// ==========================================================================
function resolveItemById(id) {
  if (!id) return null;
  if (typeof id === 'object' && id.name && id.price) return id;

  // 1. Direct match in PRODUCTS_DATA
  if (typeof PRODUCTS_DATA !== 'undefined') {
    const p = PRODUCTS_DATA.find(item => item.id === id);
    if (p) return p;
  }

  // 2. Check if crescent-${printId} from Lululemon-style showcase
  if (typeof id === 'string' && id.startsWith('crescent-')) {
    const printId = id.replace('crescent-', '');
    if (typeof PRINTS_DATA !== 'undefined') {
      const print = PRINTS_DATA.find(item => item.id === printId);
      if (print) {
        const tierKey = print.tier || 'luxe';
        const tierInfo = appEditionPricing[tierKey];
        const tierName = tierInfo ? tierInfo.name : (tierKey === 'luxe' ? 'Luxe' : 'Premium');
        const tierEmoji = tierInfo?.emoji || (tierKey === 'luxe' ? '✨' : '🌿');
        const badgeText = print.badge || `${tierEmoji} ${tierName}`.trim();
        return {
          id: id,
          name: `Everyday Crescent Hobo (${print.name})`,
          price: print.price,
          originalPrice: print.originalPrice || Math.round(print.price * 1.2),
          image: print.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg',
          motif: print.motif || print.name,
          fabric: print.fabric || 'Authentic Sambalpuri Handloom Ikat Weave',
          tier: print.tier,
          tag: badgeText,
          badge: badgeText,
          origin: print.origin || 'Bargarh, Odisha, India',
          rating: print.rating || 4.9,
          reviewsCount: print.reviewsCount || 38,
          dimensions: print.dimensions || '12in W x 8.5in H x 3.5in D',
          description: print.desc || print.description || `Handcrafted crescent hobo bag featuring authentic ${print.name} weave in ${tierName}.`,
          highlights: print.highlights || [
            'Authentic Sambalpuri Handloom Ikat Weave',
            'Supple vegan black leather shoulder strap',
            'Interior zip compartment with phone sleeve',
            'Direct artisan support in Western Odisha'
          ]
        };
      }
    }
  }

  // 3. Direct match in PRINTS_DATA
  if (typeof PRINTS_DATA !== 'undefined') {
    const print = PRINTS_DATA.find(item => item.id === id);
    if (print) {
      const tierKey = print.tier || 'luxe';
      const tierInfo = appEditionPricing[tierKey];
      const tierName = tierInfo ? tierInfo.name : (tierKey === 'luxe' ? 'Luxe' : 'Premium');
      const tierEmoji = tierInfo?.emoji || (tierKey === 'luxe' ? '✨' : '🌿');
      const badgeText = print.badge || `${tierEmoji} ${tierName}`.trim();
      return {
        id: id,
        name: print.name.includes('Crescent') ? print.name : `Everyday Crescent Hobo (${print.name})`,
        price: print.price,
        originalPrice: print.originalPrice || Math.round(print.price * 1.2),
        image: print.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg',
        motif: print.motif || print.name,
        fabric: print.fabric || 'Authentic Sambalpuri Handloom Ikat Weave',
        tier: print.tier,
        tag: badgeText,
        badge: badgeText,
        origin: print.origin || 'Bargarh, Odisha, India',
        rating: print.rating || 4.9,
        reviewsCount: print.reviewsCount || 24,
        dimensions: print.dimensions || '12in W x 8.5in H x 3.5in D',
        description: print.desc || print.description || `Handcrafted crescent hobo bag featuring authentic ${print.name} weave in ${tierName}.`,
        highlights: print.highlights || [
          'Authentic Sambalpuri Handloom Ikat Weave',
          'Supple vegan black leather shoulder strap',
          'Interior zip compartment with phone sleeve',
          'Direct artisan support in Western Odisha'
        ]
      };
    }
  }

  // 4. Check in OTHER_PRODUCTS_DATA (from Official Catalogues)
  if (typeof OTHER_PRODUCTS_DATA !== 'undefined') {
    const op = OTHER_PRODUCTS_DATA.find(item => item.id === id);
    if (op) {
      const tierInfo = appEditionPricing[op.tier];
      const tierName = tierInfo ? tierInfo.name : (op.tier === 'other' ? 'Heritage Line' : 'Artisan Handloom');
      const tierEmoji = tierInfo?.emoji || '👜';
      const badgeText = op.badge || `${tierEmoji} ${tierName}`.trim();
      return {
        id: op.id,
        name: op.name,
        price: op.price,
        originalPrice: op.originalPrice || Math.round(op.price * 1.2),
        image: op.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg',
        motif: op.category || op.motif || 'Handcrafted',
        fabric: op.fabric || 'Authentic Sambalpuri Handloom Weave',
        tier: op.tier || 'other',
        tag: badgeText,
        badge: badgeText,
        origin: op.origin || 'Bargarh, Odisha, India',
        rating: op.rating || 4.9,
        reviewsCount: op.reviewsCount || 30,
        dimensions: op.dimensions || '12in W x 8.5in H x 3.5in D',
        description: op.desc || op.description,
        highlights: [
          'Authentic Sambalpuri Handloom Weave',
          'Reinforced craftsmanship from official catalogue',
          'Customizable in any of our signature weaves'
        ]
      };
    }
  }

  return null;
}

function isItemWishlisted(id) {
  if (!id) return false;
  const canonical = typeof id === 'string' ? id.replace(/^crescent-/, '') : id;
  return wishlist.has(canonical) || wishlist.has(`crescent-${canonical}`) || wishlist.has(id);
}

function loadSavedState() {
  // 1. Restore Wishlist / Favorites from localStorage and Cookie
  try {
    const savedFavs = loadState(STORAGE_KEYS.FAVS);
    if (savedFavs) {
      const parsed = JSON.parse(savedFavs);
      if (Array.isArray(parsed)) {
        wishlist = new Set(parsed.map(id => typeof id === 'string' ? id.replace(/^crescent-/, '') : id));
      }
    }
  } catch (e) {
    console.warn("Failed to load saved favorites:", e);
  }

  // 2. Restore Cart from localStorage and Cookie
  try {
    const savedCart = loadState(STORAGE_KEYS.CART);
    if (savedCart) {
      const parsedIds = JSON.parse(savedCart);
      if (Array.isArray(parsedIds)) {
        cart = parsedIds
          .map(resolveItemById)
          .filter(Boolean);
      }
    }
  } catch (e) {
    console.warn("Failed to load saved cart:", e);
  }

  // 3. Restore Currency from localStorage and Cookie
  try {
    const savedCurr = loadState(STORAGE_KEYS.CURRENCY);
    if (savedCurr && (savedCurr === 'INR' || savedCurr === 'USD')) {
      currentCurrency = savedCurr;
    }
  } catch (e) {
    console.warn("Failed to load saved currency:", e);
  }
}

function persistWishlist() {
  saveState(STORAGE_KEYS.FAVS, Array.from(wishlist));
}

function persistCart() {
  const itemIds = cart.map(item => item.id);
  saveState(STORAGE_KEYS.CART, itemIds);
}

// Visual Toast Feedback
function showToast(message) {
  let toast = document.getElementById('sambalkeToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'sambalkeToast';
    toast.className = 'sambalke-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('visible');

  if (window._toastTimeout) clearTimeout(window._toastTimeout);
  window._toastTimeout = setTimeout(() => {
    toast.classList.remove('visible');
  }, 2400);
}

function loadAppEditionPricing() {
  const saved = localStorage.getItem('sambalke_edition_pricing');
  if (saved) {
    try {
      appEditionPricing = JSON.parse(saved);
    } catch (e) {}
  } else if (typeof PRICING_TIERS !== 'undefined') {
    appEditionPricing.premium = appEditionPricing.premium || { name: 'Premium Edition', emoji: '🌿', tagline: 'Premium Handloom Collection' };
    appEditionPricing.premium.price = PRICING_TIERS.PREMIUM_BASE || 2490;
    appEditionPricing.premium.originalPrice = PRICING_TIERS.PREMIUM_ORIGINAL || 2990;
    appEditionPricing.luxe = appEditionPricing.luxe || { name: 'Luxe Edition', emoji: '✨', tagline: 'Luxe • 20% Rich Ikat Weave' };
    appEditionPricing.luxe.price = PRICING_TIERS.LUXE_BASE || 2990;
    appEditionPricing.luxe.originalPrice = PRICING_TIERS.LUXE_ORIGINAL || 3590;
  }
}

// DOM Content Loaded Initializer
document.addEventListener('DOMContentLoaded', () => {
  loadAppEditionPricing();
  loadSavedState(); // Restore from browser cache & cookies first!
  renderLuluTierFilterChips();
  updateDynamicWeaveCounts();
  initLuluShowcase(); // Lululemon-style interactive bag studio
  updateHeroFeaturedCard(); // Dynamic hero bag showcase and pricing
  initReels();
  setupFilterTabs();
  setupSearch();
  setupSort();
  setupDrawers();
  setupConfigurator();
  setupCurrency();
  setupGiftPackaging();
  updateWishlistUI();
  updateCartUI();
  initOtherProducts(); // Products from official catalogue and custom tiers
  updateAllWishlistButtonStates();
  setupImageHoverZoom(); // Interactive Hover Zoom on Hero & Studio Showcase

  // Load custom storefront sections and content from cache
  const localStorefront = localStorage.getItem('sambalke_storefront_settings');
  if (localStorefront) {
    try { applyStorefrontSettings(JSON.parse(localStorefront)); } catch (e) {}
  }
  const localContent = localStorage.getItem('sambalke_brand_content');
  if (localContent) {
    try { applyBrandContent(JSON.parse(localContent)); } catch (e) {}
  }

  syncLiveProductsFromNeon(); // Asynchronously sync with Neon Postgres cloud database
});

// Real-time synchronization when Admin saves changes in another tab
window.addEventListener('storage', (e) => {
  if (e.key === 'sambalke_custom_prints' || e.key === 'sambalke_custom_other_products' || e.key === 'sambalke_edition_pricing') {
    checkAdminOverrides();
    renderLuluTierFilterChips();
    updateDynamicWeaveCounts();
    initLuluShowcase();
    initOtherProducts();
    updateHeroFeaturedCard();
    updateStaticCurrencyElements();
  }
  if (e.key === 'sambalke_storefront_settings' && e.newValue) {
    try { applyStorefrontSettings(JSON.parse(e.newValue)); } catch (err) {}
  }
  if (e.key === 'sambalke_brand_content' && e.newValue) {
    try { applyBrandContent(JSON.parse(e.newValue)); } catch (err) {}
  }
});

// Asynchronously sync live products and pricing from Neon Database
async function syncLiveProductsFromNeon() {
  try {
    const resp = await fetch(`/api/products?t=${Date.now()}`);
    if (resp.ok) {
      const data = await resp.json();
      let hasUpdates = false;

      if (data.edition_pricing && typeof data.edition_pricing === 'object') {
        appEditionPricing = data.edition_pricing;
        localStorage.setItem('sambalke_edition_pricing', JSON.stringify(data.edition_pricing));
        hasUpdates = true;
      }

      if (data.prints && Array.isArray(data.prints) && data.prints.length > 0) {
        PRINTS_DATA.length = 0;
        data.prints.forEach(p => PRINTS_DATA.push(p));
        localStorage.setItem('sambalke_custom_prints', JSON.stringify(data.prints));
        hasUpdates = true;
      }
      if (data.other_products && Array.isArray(data.other_products) && data.other_products.length > 0) {
        OTHER_PRODUCTS_DATA.length = 0;
        data.other_products.forEach(p => OTHER_PRODUCTS_DATA.push(p));
        localStorage.setItem('sambalke_custom_other_products', JSON.stringify(data.other_products));
        hasUpdates = true;
      }

      if (data.storefront_settings && typeof data.storefront_settings === 'object') {
        if (Array.isArray(data.storefront_settings.sections)) {
          let expanded = [];
          data.storefront_settings.sections.forEach(sec => {
            if (sec.id === 'collection') {
              expanded.push({ id: 'collection', name: 'Everyday Crescent Studio', icon: '👜', visible: sec.visible !== false, tag: 'Studio' });
            } else if (sec.id === 'other-products') {
              expanded.push({ id: 'other-products', name: 'Beyond Crescent: Complete Catalogue', icon: '🎒', visible: sec.visible !== false, tag: 'Catalogue' });
              if (!data.storefront_settings.sections.some(x => x.id === 'bespoke-banner')) {
                expanded.push({ id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: true, tag: 'Custom' });
              }
            } else if (sec.id === 'bespoke-banner') {
              expanded.push({ id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: sec.visible !== false, tag: 'Custom' });
            } else if (sec.id === 'heritage') {
              expanded.push({ id: 'heritage', name: 'Brand Story & Name Heritage', icon: '📜', visible: sec.visible !== false, tag: 'Brand Lore' });
              if (!data.storefront_settings.sections.some(x => x.id === 'artisans')) {
                expanded.push({ id: 'artisans', name: 'Master Artisans & Weavers Showcase', icon: '🧵', visible: true, tag: 'Artisans' });
              }
              if (!data.storefront_settings.sections.some(x => x.id === 'craft-process')) {
                expanded.push({ id: 'craft-process', name: 'Loom to Luxury Craft Stages', icon: '⚙️', visible: true, tag: 'Process' });
              }
            } else if (sec.id === 'artisans' || sec.id === 'craft-process') {
              expanded.push(sec);
            } else {
              expanded.push(sec);
            }
          });

          const gratSec = expanded.find(x => x.id === 'gratitude') || { id: 'gratitude', name: 'A Story Woven in Tradition (Brand Card)', icon: '💌', visible: true, tag: 'Story' };
          const reelsSec = expanded.find(x => x.id === 'reels') || { id: 'reels', name: 'Trending Reels & Cultural Drops', icon: '🎬', visible: true, tag: 'Engagement' };
          const faqSec = expanded.find(x => x.id === 'faq') || { id: 'faq', name: 'Frequently Asked Questions (Care & FAQ)', icon: '❓', visible: true, tag: 'Support' };
          expanded = expanded.filter(x => x.id !== 'gratitude' && x.id !== 'reels' && x.id !== 'faq');
          expanded.push(gratSec);
          expanded.push(reelsSec);
          expanded.push(faqSec);
          data.storefront_settings.sections = expanded;
        }
        localStorage.setItem('sambalke_storefront_settings', JSON.stringify(data.storefront_settings));
        applyStorefrontSettings(data.storefront_settings);
      }

      if (data.reels && Array.isArray(data.reels) && data.reels.length > 0) {
        REELS_DATA.length = 0;
        data.reels.forEach(r => REELS_DATA.push(r));
        localStorage.setItem('sambalke_custom_reels', JSON.stringify(data.reels));
        if (typeof initReels === 'function') initReels();
      }

      if (data.brand_content && typeof data.brand_content === 'object') {
        localStorage.setItem('sambalke_brand_content', JSON.stringify(data.brand_content));
        applyBrandContent(data.brand_content);
      }

      if (hasUpdates) {
        loadAppEditionPricing();
        renderLuluTierFilterChips();
        updateDynamicWeaveCounts();
        updateStaticCurrencyElements();
        initLuluShowcase();
        initOtherProducts();
        updateHeroFeaturedCard();
      }
    }
  } catch (e) {
    // Silent fallback to local catalogue
  }
}

function applyStorefrontSettings(s) {
  if (!s || typeof s !== 'object') return;
  const bar = document.querySelector('.announcement-bar');
  const content = document.querySelector('.announcement-content');
  if (bar && s.announcementEnabled === false) {
    bar.style.display = 'none';
  } else if (bar && content) {
    bar.style.display = 'block';
    if (s.announcementTheme === 'dark') {
      bar.style.background = '#1C1917';
      bar.style.color = '#FFFFFF';
    } else if (s.announcementTheme === 'gold') {
      bar.style.background = '#C59B27';
      bar.style.color = '#1C1917';
    } else {
      bar.style.background = '#8B1E2B';
      bar.style.color = '#FFFFFF';
    }
    if (s.announcementText) {
      content.innerHTML = `<span>${s.announcementText}</span>` + 
        (s.announcementLink ? ` <a href="${s.announcementLink}" class="announcement-link">Explore →</a>` : '');
    }
  }

  // Running Promotional Marquee Ticker
  if (typeof s.marqueeText === 'string') {
    const marqueeWrap = document.getElementById('storefrontMarquee');
    const marqueeTrack = document.getElementById('storefrontMarqueeTrack');
    if (marqueeWrap && marqueeTrack) {
      if (!s.marqueeText.trim()) {
        marqueeWrap.style.display = 'none';
      } else {
        marqueeWrap.style.display = '';
        marqueeTrack.innerHTML = `<span>${s.marqueeText}</span><span aria-hidden="true">${s.marqueeText}</span>`;
      }
    }
  }

  // Hero section updates
  if (s.heroHeadline) {
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) heroTitle.textContent = s.heroHeadline;
  }
  if (s.heroSubhead) {
    const heroDesc = document.querySelector('.hero-description');
    if (heroDesc) heroDesc.textContent = s.heroSubhead;
  }
  if (s.heroBadge) {
    const badgeSpan = document.querySelector('.hero-badge span:last-child');
    if (badgeSpan) badgeSpan.textContent = s.heroBadge;
  }

  // Modular Homepage Sections: Ordering & Visibility
  if (Array.isArray(s.sections) && s.sections.length > 0) {
    let expanded = [];
    s.sections.forEach(sec => {
      if (sec.id === 'collection') {
        expanded.push({ id: 'collection', name: 'Everyday Crescent Studio', icon: '👜', visible: sec.visible !== false, tag: 'Studio' });
      } else if (sec.id === 'other-products') {
        expanded.push({ id: 'other-products', name: 'Beyond Crescent: Complete Catalogue', icon: '🎒', visible: sec.visible !== false, tag: 'Catalogue' });
        if (!s.sections.some(x => x.id === 'bespoke-banner')) {
          expanded.push({ id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: true, tag: 'Custom' });
        }
      } else if (sec.id === 'bespoke-banner') {
        expanded.push({ id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: sec.visible !== false, tag: 'Custom' });
      } else if (sec.id === 'heritage') {
        expanded.push({ id: 'heritage', name: 'Brand Story & Name Heritage', icon: '📜', visible: sec.visible !== false, tag: 'Brand Lore' });
        if (!s.sections.some(x => x.id === 'artisans')) {
          expanded.push({ id: 'artisans', name: 'Master Artisans & Weavers Showcase', icon: '🧵', visible: true, tag: 'Artisans' });
        }
        if (!s.sections.some(x => x.id === 'craft-process')) {
          expanded.push({ id: 'craft-process', name: 'Loom to Luxury Craft Stages', icon: '⚙️', visible: true, tag: 'Process' });
        }
      } else if (sec.id === 'artisans' || sec.id === 'craft-process') {
        expanded.push(sec);
      } else {
        expanded.push(sec);
      }
    });

    // Defensively ensure gratitude is above reels, and FAQ is the final section before footer
    const gratSec = expanded.find(x => x.id === 'gratitude') || { id: 'gratitude', name: 'A Story Woven in Tradition (Brand Card)', icon: '💌', visible: true, tag: 'Story' };
    const reelsSec = expanded.find(x => x.id === 'reels') || { id: 'reels', name: 'Trending Reels & Cultural Drops', icon: '🎬', visible: true, tag: 'Engagement' };
    const faqSec = expanded.find(x => x.id === 'faq') || { id: 'faq', name: 'Frequently Asked Questions (Care & FAQ)', icon: '❓', visible: true, tag: 'Support' };
    expanded = expanded.filter(x => x.id !== 'gratitude' && x.id !== 'reels' && x.id !== 'faq');
    expanded.push(gratSec);
    expanded.push(reelsSec);
    expanded.push(faqSec);
    s.sections = expanded;

    const sectionMap = {
      'announcement': document.querySelector('.announcement-bar'),
      'hero': document.querySelector('.hero-section'),
      'marquee': document.querySelector('#storefrontMarquee'),
      'collection': document.querySelector('#collection'),
      'crescent-studio': document.querySelector('#collection'),
      'other-products': document.querySelector('#other-products'),
      'bespoke-banner': document.querySelector('#bespoke-banner') || document.querySelector('.bespoke-banner-section'),
      'heritage': document.querySelector('#heritage'),
      'artisans': document.querySelector('#artisans') || document.querySelector('.artisans-section'),
      'craft-process': document.querySelector('#craft-process') || document.querySelector('.craft-timeline-section'),
      'reviews': document.querySelector('.reviews-section'),
      'ig-feed': document.querySelector('.ig-feed-section'),
      'gratitude': document.querySelector('#gratitude') || document.querySelector('.gratitude-section'),
      'reels': document.querySelector('#reels'),
      'faq': document.querySelector('#faq') || document.querySelector('.faq-section')
    };

    // Reference anchor for ordering (footer)
    const footerAnchor = document.querySelector('footer');

    s.sections.forEach(sec => {
      const el = sectionMap[sec.id];
      if (!el) return;

      // Visibility toggle
      if (sec.visible === false) {
        el.style.display = 'none';
      } else {
        if (el.style.display === 'none') el.style.display = '';
      }

      // Reorder flow (skip announcement bar which stays at top)
      if (sec.id !== 'announcement' && footerAnchor && footerAnchor.parentNode) {
        footerAnchor.parentNode.insertBefore(el, footerAnchor);
      }
    });
  }
}

function applyBrandContent(c) {
  if (!c || typeof c !== 'object') return;

  // Story & Heritage
  if (c.storyHeading) {
    const titleEl = document.querySelector('.heritage-title');
    if (titleEl) titleEl.innerHTML = c.storyHeading;
  }
  if (c.storyLead) {
    const leadEl = document.querySelector('.heritage-lead');
    if (leadEl) leadEl.innerHTML = c.storyLead;
  }

  // 3 Pillars
  const items = document.querySelectorAll('.story-points .point-item');
  if (items.length >= 3) {
    if (c.point1Title) items[0].querySelector('h3').textContent = c.point1Title;
    if (c.point1Desc) items[0].querySelector('p').textContent = c.point1Desc;
    if (c.point2Title) items[1].querySelector('h3').textContent = c.point2Title;
    if (c.point2Desc) items[1].querySelector('p').textContent = c.point2Desc;
    if (c.point3Title) items[2].querySelector('h3').textContent = c.point3Title;
    if (c.point3Desc) items[2].querySelector('p').textContent = c.point3Desc;
  }

  // Contact Channels
  if (c.whatsappNumber) {
    const waPill = document.querySelector('.floating-contact-stack .wa-pill-link');
    const greeting = encodeURIComponent(c.whatsappGreeting || 'Hi SambalKe Studio!');
    if (waPill) waPill.href = `https://wa.me/${c.whatsappNumber}?text=${greeting}`;
  }
  if (c.instagramUrl) {
    document.querySelectorAll('a[href*="instagram.com"]').forEach(a => {
      a.href = c.instagramUrl;
    });
  }

  // Render Master Artisans Community Cards
  const artisanCardsContainer = document.getElementById('storefrontArtisanCards');
  const artisanSection = document.getElementById('storefrontArtisanSection');
  if (artisanCardsContainer && Array.isArray(c.artisans) && c.artisans.length > 0) {
    if (artisanSection) artisanSection.style.display = 'block';
    artisanCardsContainer.innerHTML = c.artisans.map(a => {
      const photo = a.photo || `${VERCEL_BLOB_BASE}/images/categories/cat_tote_bag.jpg`;
      return `
        <div class="storefront-artisan-card">
          <div class="storefront-artisan-top">
            <img src="${photo}" class="storefront-artisan-avatar" alt="${a.name}" onerror="this.src='${VERCEL_BLOB_BASE}/images/brand_logo.jpg'">
            <div>
              <div class="storefront-artisan-name">${a.name}</div>
              <div class="storefront-artisan-loc">📍 ${a.village || 'Bargarh, Odisha'}</div>
              <div class="storefront-artisan-craft">${a.craft || 'Double Ikat Weave'} • ${a.experience || '20+ Yrs'}</div>
            </div>
          </div>
          <div class="storefront-artisan-quote">
            "${a.quote || 'Weaving heritage with pride and enduring love.'}"
          </div>
        </div>
      `;
    }).join('');
  } else if (artisanSection && (!c.artisans || c.artisans.length === 0)) {
    artisanSection.style.display = 'none';
  }

  // Render "Loom to Luxury" Craft Steps
  const craftStepsContainer = document.getElementById('storefrontCraftSteps');
  const craftSection = document.getElementById('storefrontCraftSection');
  if (craftStepsContainer && Array.isArray(c.craftSteps) && c.craftSteps.length > 0) {
    if (craftSection) craftSection.style.display = 'block';
    craftStepsContainer.innerHTML = c.craftSteps.map((step, idx) => `
      <div class="craft-step-card">
        <div class="craft-step-badge">${step.step || idx + 1}</div>
        <h3 class="craft-step-title">${step.title}</h3>
        <p class="craft-step-desc">${step.desc}</p>
      </div>
    `).join('');
  } else if (craftSection && (!c.craftSteps || c.craftSteps.length === 0)) {
    craftSection.style.display = 'none';
  }

  // Render Handloom Care & Customer FAQ Accordion
  const faqContainer = document.getElementById('storefrontFaqAccordion');
  const faqSection = document.getElementById('faq') || document.getElementById('storefrontFaqSection');
  if (faqContainer && Array.isArray(c.faqs) && c.faqs.length > 0) {
    if (faqSection) faqSection.style.display = 'block';
    faqContainer.innerHTML = c.faqs.map((f, idx) => `
      <div class="faq-item ${idx === 0 ? 'active' : ''}">
        <button type="button" class="faq-trigger" onclick="toggleStorefrontFaq(this)">
          <span>${f.q}</span>
          <span class="faq-chevron">▾</span>
        </button>
        <div class="faq-content">
          ${f.a}
        </div>
      </div>
    `).join('');
  } else if (faqSection && (!c.faqs || c.faqs.length === 0)) {
    faqSection.style.display = 'none';
  }
}

function toggleStorefrontFaq(btn) {
  const item = btn.closest('.faq-item');
  if (!item) return;
  const wasActive = item.classList.contains('active');

  // Accordion behavior: close others if desired or toggle
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
  if (!wasActive) {
    item.classList.add('active');
  }
}

// ==========================================================================
// Product Image Interactive Hover Zoom (Hero & Studio Showcase)
// ==========================================================================
function setupImageHoverZoom() {
  // 1. First image on the page: Hero featured card
  const heroCard = document.querySelector('.hero-image-card');
  const heroImg = document.getElementById('heroFeaturedImg') || (heroCard ? heroCard.querySelector('img') : null);
  if (heroCard && heroImg) {
    attachHoverZoom(heroCard, heroImg, 2.2);
  }

  // 2. Interactive Studio Showcase Main Image
  const luluWrap = document.querySelector('.lulu-image-wrap');
  const luluImg = document.getElementById('luluActiveBagImg');
  if (luluWrap && luluImg) {
    attachHoverZoom(luluWrap, luluImg, 2.35);
  }
}

function attachHoverZoom(container, img, zoomScale = 2.2) {
  if (!container || !img) return;

  let isHovered = false;
  let rafId = null;

  function updateZoomPosition(clientX, clientY) {
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const xPercent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    const yPercent = Math.max(0, Math.min(100, (y / rect.height) * 100));

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      img.style.transformOrigin = `${xPercent.toFixed(2)}% ${yPercent.toFixed(2)}%`;
    });
  }

  function startZoom(clientX, clientY) {
    isHovered = true;
    container.classList.add('is-zoomed');
    img.style.transition = 'transform 0.22s cubic-bezier(0.2, 0, 0.2, 1), transform-origin 0.08s ease-out';
    img.style.transform = `scale(${zoomScale})`;
    updateZoomPosition(clientX, clientY);
  }

  function endZoom() {
    isHovered = false;
    if (rafId) cancelAnimationFrame(rafId);
    container.classList.remove('is-zoomed');
    img.style.transition = 'transform 0.35s ease-out, transform-origin 0.35s ease-out';
    img.style.transform = 'scale(1)';
    img.style.transformOrigin = 'center center';
  }

  container.addEventListener('mouseenter', (e) => {
    startZoom(e.clientX, e.clientY);
  });

  container.addEventListener('mousemove', (e) => {
    if (!isHovered) {
      startZoom(e.clientX, e.clientY);
      return;
    }
    updateZoomPosition(e.clientX, e.clientY);
  });

  container.addEventListener('mouseleave', () => {
    endZoom();
  });

  // Touch Support
  container.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length === 1) {
      startZoom(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    if (isHovered && e.touches && e.touches.length === 1) {
      updateZoomPosition(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  container.addEventListener('touchend', () => {
    endZoom();
  });

  container.addEventListener('touchcancel', () => {
    endZoom();
  });
}

// ==========================================================================
// Dynamic Hero Featured Card
// ==========================================================================
function updateHeroFeaturedCard() {
  const allProducts = [
    ...(typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA : []),
    ...(typeof OTHER_PRODUCTS_DATA !== 'undefined' ? OTHER_PRODUCTS_DATA : [])
  ];
  if (allProducts.length === 0) return;

  // 1. Prioritize whichever product has isHighlighted === true across ALL products (both Crescent & Other Lines!)
  let heroBag = allProducts.find(p => p.isHighlighted === true && p.isActive !== false)
             || allProducts.find(p => (p.id === 'luxe-crimson-passapalli' || p.name === 'Crimson Passapalli') && p.isActive !== false)
             || allProducts.find(p => p.tier === 'luxe' && p.isActive !== false) 
             || allProducts.find(p => p.isActive !== false);
  if (!heroBag) return;

  const heroImg = document.getElementById('heroFeaturedImg');
  if (heroImg && heroBag.image) {
    if (!heroImg.src.includes(heroBag.image)) {
      heroImg.src = heroBag.image;
    }
    heroImg.alt = `SambalKe ${heroBag.name}`;
  }

  const isOther = heroBag.tier === 'other' || heroBag.id?.startsWith('other-') || (typeof OTHER_PRODUCTS_DATA !== 'undefined' && OTHER_PRODUCTS_DATA.some(o => o.id === heroBag.id));

  const heroTag = document.querySelector('.hero-image-card .card-tag');
  if (heroTag) {
    const tierKey = heroBag.tier;
    const tierInfo = appEditionPricing[tierKey];
    const tierText = heroBag.badge || (tierInfo ? `${tierInfo.emoji || ''} ${tierInfo.name}`.trim() : (tierKey === 'luxe' ? '✨ Luxe' : (tierKey === 'premium' ? '🌿 Premium' : '👜 Heritage Collection')));
    heroTag.textContent = tierText;
    heroTag.className = `card-tag ${tierKey === 'luxe' ? 'luxe' : (tierKey === 'premium' ? 'premium' : (tierKey === 'other' ? 'other' : 'custom'))}`;
  }

  const heroTitle = document.querySelector('.hero-image-card .card-title');
  if (heroTitle) {
    heroTitle.textContent = heroBag.name;
  }

  const heroSub = document.querySelector('.hero-image-card .card-sub');
  if (heroSub) {
    heroSub.textContent = heroBag.motif 
      ? `Authentic Sambalpuri Handloom • ${heroBag.motif}` 
      : (heroBag.desc ? (heroBag.desc.length > 55 ? heroBag.desc.slice(0, 52) + '...' : heroBag.desc) : 'Handcrafted Heritage Handloom');
  }

  const heroPrice = document.getElementById('heroCardPrice');
  if (heroPrice) {
    heroPrice.textContent = formatPrice(heroBag.price);
  }

  const actionBtn = document.querySelector('.hero-image-card .card-action-btn');
  if (actionBtn) {
    if (isOther) {
      actionBtn.href = '#other-products';
      actionBtn.textContent = 'View in Catalogue';
    } else {
      actionBtn.href = '#collection';
      actionBtn.textContent = 'Explore Weaves';
    }
  }
}

function renderHeroImagePrice() {
  updateHeroFeaturedCard();
}

// ==========================================================================
// Dynamic Tier Filter Chips & Weave Counts
// ==========================================================================
function renderLuluTierFilterChips() {
  const container = document.getElementById('luluTierFilterChips');
  if (!container) return;

  const activePrints = (typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA : []).filter(p => p.isActive !== false);
  const totalCount = activePrints.length;

  let html = `<button class="lulu-chip ${activeLuluFilterTier === 'all' ? 'active' : ''}" data-tier="all">All ${totalCount} Studio Weaves</button>`;

  Object.entries(appEditionPricing).forEach(([key, tier]) => {
    const count = activePrints.filter(p => p.tier === key).length;
    // If there is no product in this category, do not show on storefront!
    if (count === 0) return;

    const emoji = tier.emoji || (key === 'luxe' ? '✨' : (key === 'premium' ? '🌿' : '🏷️'));
    const name = tier.name || (key.charAt(0).toUpperCase() + key.slice(1));
    const priceVal = tier.price || 0;
    const priceStr = formatPrice(priceVal);
    const isActive = activeLuluFilterTier === key ? 'active' : '';

    html += `
      <button class="lulu-chip ${isActive}" data-tier="${key}" id="luluChip_${key}">
        ${emoji} ${name} (${count}) • <span class="chip-price">${priceStr}</span>
      </button>
    `;
  });

  if (activeLuluFilterTier !== 'all' && activePrints.filter(p => p.tier === activeLuluFilterTier).length === 0) {
    activeLuluFilterTier = 'all';
  }

  container.innerHTML = html;

  container.querySelectorAll('.lulu-chip').forEach(chip => {
    chip.onclick = () => {
      container.querySelectorAll('.lulu-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeLuluFilterTier = chip.dataset.tier;
      initLuluShowcase();
    };
  });
}

function updateDynamicWeaveCounts() {
  const activeCount = typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA.filter(p => p.isActive !== false).length : 36;
  const allChip = document.querySelector('#luluTierFilterChips .lulu-chip[data-tier="all"]');
  if (allChip) allChip.textContent = `All ${activeCount} Studio Weaves`;

  const tagline = document.querySelector('.lulu-tagline');
  if (tagline) {
    tagline.textContent = `Our iconic ergonomic crescent curve in ${activeCount} authentic Sambalpuri Bandha Ikat studio weaves. Select any print circle to switch colors and view pricing.`;
  }

  const sectionDesc = document.querySelector('.collection-section .section-desc');
  if (sectionDesc) {
    sectionDesc.textContent = `Hand-tied Bandha motifs, textured cotton-silks, and ergonomic silhouettes. Explore all ${activeCount} authentic weaves below with instant live preview on stone and transparent pricing.`;
  }
}

// ==========================================================================
// Lululemon-Style Interactive Bag Studio
// ==========================================================================
let activeLuluPrint = (typeof PRINTS_DATA !== 'undefined' && PRINTS_DATA.length > 0) 
  ? (PRINTS_DATA.find(p => p.isHighlighted === true && p.isActive !== false) || PRINTS_DATA.find(p => p.isActive !== false) || PRINTS_DATA[0]) 
  : null;
let activeLuluFilterTier = 'all';

function initLuluShowcase(filterQuery = '') {
  const container = document.getElementById('luluSwatchContainer');
  const addToCartBtn = document.getElementById('luluAddToCartBtn');
  const wishBtn = document.getElementById('luluWishBtn');

  if (!container || typeof PRINTS_DATA === 'undefined') return;

  const currentId = activeLuluPrint?.id;
  const highlighted = PRINTS_DATA.find(p => p.isHighlighted === true && p.isActive !== false);

  if (!window._userSelectedLuluSwatch && highlighted) {
    activeLuluPrint = highlighted;
  } else if (!activeLuluPrint || activeLuluPrint.isActive === false) {
    activeLuluPrint = (currentId && PRINTS_DATA.find(p => p.id === currentId && p.isActive !== false))
                   || highlighted
                   || PRINTS_DATA.find(p => p.isActive !== false)
                   || PRINTS_DATA[0];
  }

  // Render swatches filtered by activeLuluFilterTier, active status, and optional search query
  const filteredPrints = PRINTS_DATA.filter(p => {
    if (p.isActive === false) return false;
    if (activeLuluFilterTier !== 'all' && p.tier !== activeLuluFilterTier) return false;
    if (filterQuery && filterQuery.trim() !== '') {
      const q = filterQuery.toLowerCase();
      return (p.name && p.name.toLowerCase().includes(q)) ||
             (p.motif && p.motif.toLowerCase().includes(q)) ||
             (p.desc && p.desc.toLowerCase().includes(q)) ||
             (p.badge && p.badge.toLowerCase().includes(q));
    }
    return true;
  });

  if (filteredPrints.length > 0 && !filteredPrints.some(p => p.id === activeLuluPrint?.id)) {
    activeLuluPrint = filteredPrints[0];
  }

  if (filteredPrints.length === 0) {
    container.innerHTML = `<span style="font-size: 0.85rem; color: var(--text-muted); padding: 0.75rem 0;">No weaves found matching "${filterQuery}"</span>`;
  } else {
    container.innerHTML = filteredPrints.map(p => {
      const isActive = activeLuluPrint && p.id === activeLuluPrint.id;
      const isHighlighted = p.isHighlighted === true;
      const tierInfo = appEditionPricing[p.tier];
      const tierName = tierInfo ? tierInfo.name : (p.tier === 'luxe' ? 'Luxe' : 'Premium');
      const tierLabel = `${tierName} • ${formatPrice(p.price)}`;
      const highlightNote = isHighlighted ? ' ⭐ (Highlighted on Page)' : '';
      const swatchImg = p.swatch || p.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';
      return `
        <button class="swatch-circle ${isActive ? 'active' : ''} ${isHighlighted ? 'is-highlighted-bag' : ''}" 
                style="background-image: url('${swatchImg}')" 
                title="${p.name}${highlightNote} (${tierLabel})"
                onclick="selectLuluPrint('${p.id}')"
                data-id="${p.id}"
                aria-label="${p.name}">
        </button>
      `;
    }).join('');
  }

  updateLuluUI();

  // Add to cart click
  if (addToCartBtn) {
    addToCartBtn.onclick = () => {
      if (activeLuluPrint) {
        const bagId = `crescent-${activeLuluPrint.id}`;
        addToCart(bagId);
      }
    };
  }

  // Wishlist click
  if (wishBtn) {
    wishBtn.onclick = () => {
      if (activeLuluPrint) {
        const bagId = `crescent-${activeLuluPrint.id}`;
        toggleWishlist(bagId);
      }
    };
  }
}

function selectLuluPrint(printId) {
  const print = PRINTS_DATA.find(p => p.id === printId);
  if (!print) return;

  window._userSelectedLuluSwatch = true;
  activeLuluPrint = print;
  
  const imgEl = document.getElementById('luluActiveBagImg');
  if (imgEl) {
    imgEl.classList.add('switching');
    imgEl.style.transform = 'scale(1)';
    imgEl.style.transformOrigin = 'center center';
    const wrap = imgEl.closest('.lulu-image-wrap');
    if (wrap) wrap.classList.remove('is-zoomed');
    setTimeout(() => {
      imgEl.src = print.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg';
      imgEl.classList.remove('switching');
    }, 100);
  }

  // Update active swatch class
  document.querySelectorAll('#luluSwatchContainer .swatch-circle').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.id === printId);
  });

  updateLuluUI();
}

function updateLuluUI() {
  const titleEl = document.getElementById('luluColorName');
  const tierBadge = document.getElementById('luluActiveTierBadge');
  const tierIndicator = document.getElementById('luluTierIndicator');
  const priceDisplay = document.getElementById('luluActivePriceDisplay');
  const origPriceDisplay = document.getElementById('luluActiveOrigPriceDisplay');
  const addPriceBtn = document.getElementById('luluAddPriceBtn');
  const tierNote = document.getElementById('luluTierNote');
  const wishBtn = document.getElementById('luluWishBtn');
  const waBtn = document.getElementById('luluWhatsAppBtn');
  const imgEl = document.getElementById('luluActiveBagImg');

  if (!activeLuluPrint) return;

  if (imgEl && activeLuluPrint.image) {
    if (!imgEl.src.includes(activeLuluPrint.image)) {
      imgEl.src = activeLuluPrint.image;
    }
    imgEl.alt = `SambalKe ${activeLuluPrint.name} Crescent Hobo`;
  }

  const tierKey = activeLuluPrint.tier || 'luxe';
  const tierInfo = appEditionPricing[tierKey];
  const tierName = tierInfo ? tierInfo.name : (tierKey === 'luxe' ? 'Luxe' : (tierKey === 'premium' ? 'Premium' : tierKey));
  const tierEmoji = tierInfo?.emoji || (tierKey === 'luxe' ? '✨' : (tierKey === 'premium' ? '🌿' : '🏷️'));
  const badgeText = activeLuluPrint.badge || `${tierEmoji} ${tierName}`.trim();
  const priceFormatted = formatPrice(activeLuluPrint.price);
  const origPriceFormatted = formatPrice(activeLuluPrint.originalPrice || Math.round(activeLuluPrint.price * 1.2));

  if (titleEl) titleEl.textContent = activeLuluPrint.name;

  if (tierBadge) {
    tierBadge.textContent = badgeText;
    tierBadge.className = `lulu-tier-badge ${tierKey === 'luxe' ? 'luxe' : (tierKey === 'premium' ? 'premium' : 'custom')}`;
  }

  if (tierIndicator) {
    tierIndicator.textContent = tierName;
    tierIndicator.className = `lulu-tier-indicator ${tierKey === 'luxe' ? 'luxe' : (tierKey === 'premium' ? 'premium' : 'custom')}`;
  }

  if (tierNote) {
    const defaultTagline = tierKey === 'luxe' 
      ? 'Luxe • 20% Rich Ikat Weave' 
      : (tierKey === 'premium' ? 'Premium Handloom Collection' : `${tierName} Handloom Collection`);
    const noteText = tierInfo?.tagline || tierInfo?.note || defaultTagline;
    tierNote.textContent = noteText;
    tierNote.className = `lulu-tier-note ${tierKey === 'luxe' ? 'luxe' : (tierKey === 'premium' ? 'premium' : 'custom')}`;
  }

  if (priceDisplay) priceDisplay.textContent = priceFormatted;

  const discountBadge = document.getElementById('luluDiscountBadge');
  if (activeLuluPrint.originalPrice && activeLuluPrint.originalPrice > activeLuluPrint.price) {
    const discount = Math.round(((activeLuluPrint.originalPrice - activeLuluPrint.price) / activeLuluPrint.originalPrice) * 100);
    if (origPriceDisplay) {
      origPriceDisplay.textContent = origPriceFormatted;
      origPriceDisplay.style.display = 'inline';
    }
    if (discountBadge) {
      discountBadge.textContent = `${discount}% OFF`;
      discountBadge.style.display = 'inline-block';
    }
  } else {
    if (origPriceDisplay) origPriceDisplay.style.display = 'none';
    if (discountBadge) discountBadge.style.display = 'none';
  }

  if (addPriceBtn) addPriceBtn.textContent = priceFormatted;

  if (wishBtn) {
    const isWish = isItemWishlisted(activeLuluPrint.id);
    wishBtn.classList.toggle('active', isWish);
    const svg = wishBtn.querySelector('svg');
    if (svg) {
      svg.setAttribute('fill', isWish ? '#DC2626' : 'none');
      svg.setAttribute('stroke', isWish ? '#DC2626' : 'currentColor');
    }
  }

  if (waBtn) {
    const editionName = tierName;
    const msg = `Hi SambalKe Studio! 👋 I would like to order the Everyday Crescent Hobo in ${encodeURIComponent(activeLuluPrint.name)} (${editionName} - ${priceFormatted}). Could you confirm availability?`;
    waBtn.href = `https://wa.me/918971188019?text=${msg}`;
  }

  // Update print lore & heritage inspiration card below bag
  updateLuluInspiration();
}

function updateLuluInspiration() {
  if (!activeLuluPrint) return;

  const motifEl = document.getElementById('luluInspirationMotif');
  const storyEl = document.getElementById('luluInspirationStory');
  const originEl = document.getElementById('luluInspirationOrigin');
  const craftEl = document.getElementById('luluInspirationCraft');

  if (motifEl) {
    motifEl.textContent = activeLuluPrint.motif || activeLuluPrint.name;
  }
  if (storyEl) {
    storyEl.textContent = activeLuluPrint.description || activeLuluPrint.desc || 'Intricately tie-dyed Sambalpuri Bandha handwoven by generational artisan clusters in Western Odisha.';
  }
  if (originEl) {
    originEl.textContent = `📍 ${activeLuluPrint.origin || 'Bargarh, Western Odisha'}`;
  }
  if (craftEl) {
    craftEl.textContent = activeLuluPrint.fabric || '100% Authentic Handloom';
  }
}

// ==========================================================================
// Complete Collection: Other Categories & Custom Tier Products
// ==========================================================================
function initOtherProducts(filterQuery = '') {
  const container = document.getElementById('otherProductsContainer');
  if (!container) return;

  // 1. Get all active items from OTHER_PRODUCTS_DATA
  const otherItems = (typeof OTHER_PRODUCTS_DATA !== 'undefined' ? OTHER_PRODUCTS_DATA : [])
    .filter(item => item.isActive !== false);

  // 2. ALSO include any products from PRINTS_DATA that belong to custom tiers,
  // so EVERY newly created custom tier product is also featured as a complete product card!
  const customTierPrints = (typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA : [])
    .filter(p => p.isActive !== false && p.tier !== 'luxe' && p.tier !== 'premium');

  // Combine and deduplicate
  const seenIds = new Set();
  const allItems = [];
  [...customTierPrints, ...otherItems].forEach(item => {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      allItems.push(item);
    }
  });

  const section = document.getElementById('otherProductsSection') || (container ? container.closest('.collection-section, section') : null);
  if (allItems.length === 0) {
    if (section) section.style.display = 'none';
    container.innerHTML = '';
    return;
  } else if (section) {
    section.style.display = '';
  }

  // Filter if search query exists
  let displayList = allItems;
  if (filterQuery && filterQuery.trim() !== '') {
    const q = filterQuery.toLowerCase();
    displayList = displayList.filter(item => 
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.motif && item.motif.toLowerCase().includes(q)) ||
      (item.badge && item.badge.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      (item.desc && item.desc.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  }

  // Sort highlighted to front
  displayList.sort((a, b) => {
    if (a.isHighlighted && !b.isHighlighted) return -1;
    if (!a.isHighlighted && b.isHighlighted) return 1;
    return 0;
  });

  if (displayList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem;">
        <span style="font-size: 2.5rem;">🔍</span>
        <h4 style="font-family: var(--font-serif); margin-top: 0.75rem;">No matching artisan pieces found</h4>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Try searching for another style or weave name.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = displayList.map(item => {
    const isWish = isItemWishlisted(item.id);
    const isHighlighted = item.isHighlighted === true;
    const highlightBadge = isHighlighted 
      ? '<span class="other-card-highlight-badge" style="position: absolute; top: 12px; left: 12px; background: #FEF3C7; color: #92400E; border: 1.5px solid #FCD34D; font-size: 0.72rem; font-weight: 700; padding: 0.25rem 0.6rem; border-radius: 20px; z-index: 4; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">⭐ Highlighted on Page</span>' 
      : '';
    const tierInfo = appEditionPricing[item.tier];
    const categoryText = item.category || (tierInfo ? `${tierInfo.emoji || ''} ${tierInfo.name}`.trim() : (item.tier === 'other' ? 'Heritage Line' : 'Artisan Handloom'));
    const badgeText = item.badge || (tierInfo ? `${tierInfo.emoji || ''} ${tierInfo.name}`.trim() : (item.tier === 'other' ? 'Catalogue Line' : 'Signature Piece'));
    const descText = item.desc || item.description || 'Pure handwoven Sambalpuri double-Ikat craftsmanship.';
    const dimensionsText = item.dimensions || '12in W x 8.5in H x 3.5in D';
    const originalPriceVal = item.originalPrice || Math.round(item.price * 1.2);
    const waUrl = `https://wa.me/918971188019?text=Hi%20SambalKe,%20I%20am%20interested%20in%20ordering%20the%20${encodeURIComponent(item.name)}%20(${encodeURIComponent(formatPrice(item.price))}).`;

    return `
      <div class="other-product-card ${isHighlighted ? 'is-highlighted-card' : ''}" id="card-${item.id}" style="${isHighlighted ? 'border: 2px solid #F59E0B; box-shadow: 0 8px 24px rgba(245, 158, 11, 0.25);' : ''}">
        <div class="other-card-img-wrap" id="wrap-${item.id}" onclick="openProductModal('${item.id}')" style="cursor: pointer;">
          <img src="${item.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg'}" alt="${item.name}" loading="lazy">
          ${highlightBadge}
          <span class="other-card-badge" style="${isHighlighted ? 'top: 42px;' : ''}">${badgeText}</span>
          <button class="other-card-wish-btn ${isWish ? 'active' : ''}" 
                  data-id="${item.id}"
                  onclick="event.stopPropagation(); toggleWishlist('${item.id}');" 
                  aria-label="Save ${item.name} to wishlist">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWish ? '#DC2626' : 'none'}" stroke="${isWish ? '#DC2626' : 'currentColor'}" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <span class="zoom-hint-pill">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            Hover to Zoom
          </span>
        </div>
        <div class="other-card-body">
          <span class="other-card-category">${categoryText}</span>
          <h3 class="other-card-title" onclick="openProductModal('${item.id}')" style="cursor: pointer;">${item.name}</h3>
          <p class="other-card-desc">${descText}</p>
          <span class="other-card-dim">📐 ${dimensionsText}</span>
          <div class="other-card-price-row">
            <span class="other-card-price">${formatPrice(item.price)}</span>
            <span class="other-card-orig-price">${formatPrice(originalPriceVal)}</span>
          </div>
          <div class="other-card-actions">
            <button class="btn btn-primary" onclick="addToCart('${item.id}')" style="flex: 1.1;">
              Add to Bag
            </button>
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp" style="flex: 1;">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Attach hover zoom to each other product card image
  displayList.forEach(item => {
    const wrap = document.getElementById(`wrap-${item.id}`);
    if (wrap) {
      const img = wrap.querySelector('img');
      if (img) attachHoverZoom(wrap, img, 2.2);
    }
  });
}

function changeCardSwatch(prodId, swatchId) {
  const prod = PRODUCTS_DATA.find(p => p.id === prodId);
  const swatch = PRINTS_DATA.find(s => s.id === swatchId);
  if (!prod || !swatch) return;

  prod.image = swatch.image;
  prod.price = swatch.price;
  prod.originalPrice = swatch.originalPrice;
  prod.motif = `${swatch.name} (${swatch.tier === 'luxe' ? 'Luxe' : 'Premium'})`;
  prod.tag = swatch.tier === 'luxe' ? '✨ Luxe' : '🌿 Premium';

  initProducts();
}

// ==========================================================================
// 1. Trending Reels Section
// ==========================================================================
function initReels() {
  const container = document.getElementById('reelsContainer');
  if (!container) return;

  container.innerHTML = REELS_DATA.map(reel => `
    <div class="reel-card" onclick="openReelModal('${reel.id}')">
      <img src="${reel.image}" alt="${reel.title}" loading="lazy">
      <div class="reel-overlay">
        <div class="reel-top-row">
          <span class="reel-badge">${reel.badge}</span>
          <span class="reel-views">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            ${reel.views}
          </span>
        </div>

        <div class="reel-center-play">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </div>

        <div class="reel-bottom-info">
          <h4 class="reel-title">${reel.title}</h4>
          <p class="reel-quote">"${reel.quote}"</p>
          <div class="reel-audio-bar">
            <svg class="audio-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
            <span>${reel.sound}</span>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// ==========================================================================
// 2. Product Catalog & Filtering
// ==========================================================================
function getFilteredProducts() {
  let list = PRODUCTS_DATA.filter(p => p.isActive !== false);

  // Category / Tier Filter
  if (activeCategory !== 'all') {
    list = list.filter(p => {
      if (activeCategory === 'luxe') return p.tier === 'luxe';
      if (activeCategory === 'premium') return p.tier === 'premium';
      if (activeCategory === 'bestseller') return (p.tag && p.tag.toLowerCase().includes('bestseller')) || (p.collection === 'bestseller') || p.rating >= 4.9;
      return p.collection === activeCategory || p.tier === activeCategory;
    });
  }

  // Search Filter
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase();
    list = list.filter(p => 
      p.name.toLowerCase().includes(q) ||
      (p.motif && p.motif.toLowerCase().includes(q)) ||
      (p.fabric && p.fabric.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }

  // Sorting
  if (currentSort === 'price-low') {
    list.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price-high') {
    list.sort((a, b) => b.price - a.price);
  } else if (currentSort === 'rating') {
    list.sort((a, b) => b.rating - a.rating);
  }

  return list;
}

function initProducts() {
  const container = document.getElementById('productsContainer');
  const countEl = document.getElementById('productResultsCount');
  if (!container) return;

  const products = getFilteredProducts();

  if (countEl) {
    countEl.textContent = `Showing ${products.length} handcrafted ${products.length === 1 ? 'piece' : 'pieces'}`;
  }

  if (products.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem;">
        <span style="font-size: 3rem;">🔍</span>
        <h3 style="font-family: var(--font-serif); margin-top: 1rem;">No matching handbags found</h3>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Try adjusting your search terms or browse all collections.</p>
        <button class="btn btn-primary" onclick="resetFilters()">View All Bags</button>
      </div>
    `;
    return;
  }

  container.innerHTML = products.map(prod => {
    const isWishlisted = isItemWishlisted(prod.id);
    const discount = Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100);

    return `
      <article class="product-card">
        <div class="product-img-wrap" onclick="openProductModal('${prod.id}')">
          <img src="${prod.image}" alt="${prod.name}" loading="lazy">
          <span class="product-badge">${prod.tag}</span>
          
          <button class="product-wish-btn ${isWishlisted ? 'active' : ''}" 
                  data-id="${prod.id}"
                  onclick="event.stopPropagation(); toggleWishlist('${prod.id}')"
                  aria-label="Save to Wishlist">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWishlisted ? '#DC2626' : 'none'}" stroke="${isWishlisted ? '#DC2626' : 'currentColor'}" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>

          <span class="product-quick-view">Quick View</span>
        </div>

        ${prod.swatches ? `
          <div class="card-swatches-row">
            ${prod.swatches.slice(0, 7).map(sw => `
              <span class="card-swatch-circle ${sw.image === prod.image ? 'active' : ''}" 
                    style="background-image: url('${sw.swatch}')" 
                    title="${sw.name} (${sw.tier === 'luxe' ? 'Luxe • ' + formatPrice(sw.price) : 'Premium • ' + formatPrice(sw.price)})" 
                    onclick="event.stopPropagation(); changeCardSwatch('${prod.id}', '${sw.id}')"></span>
            `).join('')}
            <span class="card-swatch-more" onclick="event.stopPropagation(); openProductModal('${prod.id}')">+${prod.swatches.length - 7} more</span>
          </div>
        ` : ''}

        <div class="product-info">
          <div class="product-meta-row">
            <span class="product-origin">${prod.origin.split(',')[0]}</span>
            <span class="product-rating">★ ${prod.rating} (${prod.reviewsCount})</span>
          </div>

          <h3 class="product-name" onclick="openProductModal('${prod.id}')" style="cursor: pointer;">${prod.name}</h3>
          <p class="product-motif">${prod.motif}</p>

          <div class="product-pricing">
            <span class="current-price">${formatPrice(prod.price)}</span>
            <span class="original-price">${formatPrice(prod.originalPrice)}</span>
            <span class="discount-badge">${discount}% OFF</span>
          </div>

          <div class="product-card-actions">
            <button class="add-bag-btn" onclick="addToCart('${prod.id}')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              Add to Bag
            </button>
            <a href="https://wa.me/918971188019?text=Hi%20SambalKe,%20I%20want%20to%20order%20the%20${encodeURIComponent(prod.name)}%20(${encodeURIComponent(formatPrice(prod.price))})." 
               target="_blank" rel="noopener" class="quick-wa-btn" title="Direct Order on WhatsApp">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.668-.699c.97.531 1.77.82 2.792.82 3.183 0 5.77-2.587 5.77-5.767 0-3.182-2.587-5.768-5.77-5.768zm0 10.354c-.934 0-1.743-.274-2.457-.741l-.176-.115-1.579.414.421-1.54-.122-.194c-.516-.819-.789-1.564-.788-2.41 0-2.527 2.056-4.583 4.583-4.583 2.528 0 4.584 2.056 4.584 4.583 0 2.528-2.056 4.584-4.583 4.584z"/></svg>
            </a>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function setupFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.filter;
      initProducts();
    });
  });
}

function setupSearch() {
  const toggleBtn = document.getElementById('searchToggleBtn');
  const drawer = document.getElementById('searchDrawer');
  const input = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearchBtn');

  if (toggleBtn && drawer && input) {
    toggleBtn.addEventListener('click', () => {
      drawer.classList.toggle('open');
      if (drawer.classList.contains('open')) {
        input.focus();
      }
    });

    input.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      initOtherProducts(searchQuery);
      initLuluShowcase(searchQuery);
    });

    clearBtn.addEventListener('click', () => {
      input.value = '';
      searchQuery = '';
      initOtherProducts('');
      initLuluShowcase('');
      drawer.classList.remove('open');
    });
  }
}

function setupSort() {
  const select = document.getElementById('sortSelect');
  if (select) {
    select.addEventListener('change', (e) => {
      currentSort = e.target.value;
      initOtherProducts(searchQuery);
    });
  }
}

function resetFilters() {
  activeCategory = 'all';
  searchQuery = '';
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  
  document.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.filter === 'all');
  });

  initOtherProducts('');
  initLuluShowcase('');
}

// ==========================================================================
// 3. Currency Selector Implementation
// ==========================================================================
function updateStaticCurrencyElements() {
  renderLuluTierFilterChips();
  updateDynamicWeaveCounts();

  const giftPriceEl = document.getElementById('giftPriceDisplay');
  if (giftPriceEl && typeof GIFT_PACKAGING !== 'undefined') {
    giftPriceEl.textContent = `+${formatPrice(GIFT_PACKAGING.priceInr)}`;
  }

  const swatches = document.querySelectorAll('#luluSwatchContainer .swatch-circle');
  if (typeof PRINTS_DATA !== 'undefined' && swatches.length > 0) {
    swatches.forEach(btn => {
      const p = PRINTS_DATA.find(item => item.id === btn.dataset.id);
      if (p) {
        const tierInfo = appEditionPricing[p.tier];
        const tierName = tierInfo ? tierInfo.name : (p.tier === 'luxe' ? 'Luxe' : 'Premium');
        const tierLabel = `${tierName} • ${formatPrice(p.price)}`;
        btn.title = `${p.name} (${tierLabel})`;
      }
    });
  }

  updateHeroFeaturedCard();
  initOtherProducts(searchQuery);
}

function setupCurrency() {
  const selector = document.getElementById('currencySelector');
  if (selector) {
    // Sync dropdown selection with restored currentCurrency
    selector.value = currentCurrency;

    selector.addEventListener('change', (e) => {
      currentCurrency = e.target.value;
      saveState(STORAGE_KEYS.CURRENCY, currentCurrency);
      updateStaticCurrencyElements();
      initProducts();
      updateLuluUI();
      updateHeroFeaturedCard();
      initOtherProducts();
      updateConfigSummary();
      updateCartUI();
      updateWishlistUI();

      // If Quick View modal is currently open, refresh it in new currency
      const modal = document.getElementById('productModal');
      if (modal && modal.classList.contains('active')) {
        const currentTitle = modal.querySelector('.modal-title');
        if (currentTitle && typeof PRINTS_DATA !== 'undefined') {
          const matchingProd = PRINTS_DATA.find(p => p.name === currentTitle.textContent) || (typeof OTHER_PRODUCTS_DATA !== 'undefined' ? OTHER_PRODUCTS_DATA.find(p => p.name === currentTitle.textContent) : null);
          if (matchingProd) openProductModal(matchingProd.id);
        }
      }
    });
  }

  // Ensure all static currency elements reflect restored currency on load
  updateStaticCurrencyElements();
}

// ==========================================================================
// 4. Gift Packaging & Personalization Implementation
// ==========================================================================
function setupGiftPackaging() {
  const checkbox = document.getElementById('giftToggleCheckbox');
  const detailsForm = document.getElementById('giftDetailsForm');
  const recipientInput = document.getElementById('giftRecipientInput');
  const messageInput = document.getElementById('giftMessageInput');
  const giftPriceEl = document.getElementById('giftPriceDisplay');

  if (giftPriceEl && typeof GIFT_PACKAGING !== 'undefined') {
    giftPriceEl.textContent = `+${formatPrice(GIFT_PACKAGING.priceInr)}`;
  }

  if (checkbox) {
    checkbox.addEventListener('change', (e) => {
      isGiftPackagingSelected = e.target.checked;
      if (detailsForm) {
        detailsForm.style.display = isGiftPackagingSelected ? 'flex' : 'none';
      }
      updateCartUI();
    });
  }

  if (recipientInput) {
    recipientInput.addEventListener('input', (e) => {
      giftRecipient = e.target.value;
      updateCartUI();
    });
  }

  if (messageInput) {
    messageInput.addEventListener('input', (e) => {
      giftMessage = e.target.value;
      updateCartUI();
    });
  }
}

// ==========================================================================
// 5. Wishlist System (Persists to Browser Cache & Cookie)
// ==========================================================================
function updateAllWishlistButtonStates() {
  // 1. Studio wish button
  const luluWishBtn = document.getElementById('luluWishBtn');
  if (luluWishBtn && activeLuluPrint) {
    const isWish = isItemWishlisted(activeLuluPrint.id);
    luluWishBtn.classList.toggle('active', isWish);
    const svg = luluWishBtn.querySelector('svg');
    if (svg) {
      svg.setAttribute('fill', isWish ? '#DC2626' : 'none');
      svg.setAttribute('stroke', isWish ? '#DC2626' : 'currentColor');
    }
  }

  // 2. All product card wish buttons in otherProductsContainer and productsContainer
  document.querySelectorAll('.other-card-wish-btn, .product-wish-btn').forEach(btn => {
    const wrap = btn.closest('.other-card-img-wrap, .product-img-wrap');
    const id = btn.dataset.id || (wrap && wrap.id ? wrap.id.replace('wrap-', '') : null);
    if (id) {
      const isWish = isItemWishlisted(id);
      btn.classList.toggle('active', isWish);
      const svg = btn.querySelector('svg');
      if (svg) {
        svg.setAttribute('fill', isWish ? '#DC2626' : 'none');
        svg.setAttribute('stroke', isWish ? '#DC2626' : 'currentColor');
      }
    }
  });

  // 3. Quick view modal favorite button if open
  document.querySelectorAll('[id^="modalFavBtn-"]').forEach(btn => {
    const id = btn.id.replace('modalFavBtn-', '');
    const isWish = isItemWishlisted(id);
    btn.className = `btn ${isWish ? 'btn-primary' : 'btn-outline'}`;
    const svg = btn.querySelector('svg');
    if (svg) {
      svg.setAttribute('fill', isWish ? 'currentColor' : 'none');
    }
    const textEl = document.getElementById(`modalFavText-${id}`);
    if (textEl) textEl.textContent = isWish ? 'Saved in Favorites ❤️' : 'Save to Favorites';
  });
}

function toggleWishlist(rawId) {
  if (!rawId) return;
  const canonical = typeof rawId === 'string' ? rawId.replace(/^crescent-/, '') : rawId;
  const crescent = `crescent-${canonical}`;

  let isAdded = false;
  if (wishlist.has(canonical) || wishlist.has(crescent) || wishlist.has(rawId)) {
    wishlist.delete(canonical);
    wishlist.delete(crescent);
    wishlist.delete(rawId);
    isAdded = false;
  } else {
    wishlist.add(canonical);
    isAdded = true;
  }

  // Immediately persist to localStorage and Cookie!
  persistWishlist();
  updateWishlistUI();
  updateLuluUI();
  updateAllWishlistButtonStates();

  const item = resolveItemById(canonical) || resolveItemById(rawId);
  const prodName = item ? item.name : 'Handbag';
  if (isAdded) {
    showToast(`Saved "${prodName}" to Favorites ❤️`);
  } else {
    showToast(`Removed "${prodName}" from Favorites`);
  }
}

function updateWishlistUI() {
  const countEl = document.getElementById('wishlistCount');
  const drawerCountEl = document.getElementById('wishlistDrawerCount');
  const container = document.getElementById('wishlistItemsContainer');
  const footer = document.getElementById('wishlistFooter');

  if (countEl) countEl.textContent = wishlist.size;
  if (drawerCountEl) drawerCountEl.textContent = `${wishlist.size} ${wishlist.size === 1 ? 'Item' : 'Items'}`;

  if (!container) return;

  const items = Array.from(wishlist).map(resolveItemById).filter(Boolean);

  if (items.length === 0) {
    if (footer) footer.style.display = 'none';
    container.innerHTML = `
      <div class="empty-drawer">
        <span class="empty-icon">❤️</span>
        <h4>No saved bags yet</h4>
        <p>Click the heart icon on any handbag or studio weave to save it to your wishlist.</p>
        <button class="btn btn-primary" onclick="closeDrawer(); window.location.hash = 'crescent-showcase';">Explore Studio Weaves</button>
      </div>
    `;
    return;
  }

  if (footer) footer.style.display = 'block';

  container.innerHTML = items.map(item => {
    const isLuxe = item.tier === 'luxe';
    const waInquiry = `https://wa.me/918971188019?text=Hi%20SambalKe,%20I%20am%20interested%20in%20ordering%20the%20${encodeURIComponent(item.name)}%20(${encodeURIComponent(formatPrice(item.price))}).`;
    return `
      <div class="drawer-item" style="display: flex; gap: 0.85rem; align-items: center; padding: 0.85rem 0; border-bottom: 1px solid var(--border-light);">
        <img src="${item.image}" alt="${item.name}" class="drawer-item-img" style="width: 75px; height: 100px; aspect-ratio: 3/4; object-fit: cover; border-radius: var(--radius-sm); border: 1px solid var(--border-light); background: #FAF9F6;">
        <div class="drawer-item-details" style="flex: 1; min-width: 0;">
          <div style="display: flex; gap: 0.35rem; align-items: center; margin-bottom: 0.2rem;">
            <span style="font-size: 0.68rem; font-weight: 700; color: ${isLuxe ? '#8C6203' : '#2F5A35'}; background: ${isLuxe ? '#FAF2DA' : '#EBF3EB'}; padding: 0.12rem 0.45rem; border-radius: var(--radius-full);">
              ${isLuxe ? `✨ Luxe (${formatPrice(item.price)})` : `🌿 Premium (${formatPrice(item.price)})`}
            </span>
          </div>
          <h4 class="drawer-item-title" style="font-family: var(--font-serif); font-size: 0.95rem; margin-bottom: 0.15rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text-primary);">${item.name}</h4>
          <p class="drawer-item-motif" style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.3rem;">${item.motif}</p>
          <div class="drawer-item-price" style="font-weight: 700; color: var(--primary-accent); font-size: 0.95rem;">${formatPrice(item.price)}</div>
          
          <div style="display: flex; gap: 0.85rem; align-items: center; margin-top: 0.45rem;">
            <button class="drawer-item-remove" style="background: none; border: none; color: #DC2626; font-size: 0.75rem; cursor: pointer; text-decoration: underline; padding: 0;" onclick="toggleWishlist('${item.id}')">Remove</button>
            <a href="${waInquiry}" target="_blank" rel="noopener" style="font-size: 0.75rem; color: #16A34A; text-decoration: none; font-weight: 600; display: inline-flex; align-items: center; gap: 0.2rem;">
              WhatsApp Inquire
            </a>
          </div>
        </div>
        <button class="btn btn-primary" style="padding: 0.45rem 0.75rem; font-size: 0.78rem; white-space: nowrap;" onclick="addToCart('${item.id}'); toggleWishlist('${item.id}')">
          Move to Bag
        </button>
      </div>
    `;
  }).join('');
}

function addAllWishlistToCart() {
  const items = Array.from(wishlist).map(resolveItemById).filter(Boolean);
  if (items.length === 0) return;

  items.forEach(item => cart.push(item));
  wishlist.clear();
  persistWishlist();
  persistCart();
  updateWishlistUI();
  updateCartUI();
  initProducts();
  updateLuluUI();
  updateAllWishlistButtonStates();
  openCartDrawer();
  showToast(`Moved ${items.length} ${items.length === 1 ? 'item' : 'items'} to Bag 👜`);
}

function shareWishlistWhatsApp() {
  const items = Array.from(wishlist).map(resolveItemById).filter(Boolean);
  if (items.length === 0) {
    showToast('Your favorites list is empty');
    return;
  }
  const summary = items.map(item => `• ${item.name} (${formatPrice(item.price)})`).join('%0A');
  const msg = `Hi SambalKe Studio! 👋 I have saved these handcrafted favorites from your website:%0A%0A${summary}%0A%0ACould you confirm availability and order details?`;
  window.open(`https://wa.me/918971188019?text=${msg}`, '_blank');
}

// ==========================================================================
// 6. Cart & Order System (Persists to Browser Cache & Cookie)
// ==========================================================================
function addToCart(prodId) {
  const item = resolveItemById(prodId);
  if (!item) return;

  cart.push(item);
  persistCart();
  updateCartUI();
  openCartDrawer();
  showToast(`Added "${item.name}" to Bag 👜`);
}

function removeFromCart(index) {
  const removed = cart[index];
  cart.splice(index, 1);
  persistCart();
  updateCartUI();
  if (removed) {
    showToast(`Removed "${removed.name}" from Bag`);
  }
}

function updateCartUI() {
  const countEl = document.getElementById('cartCount');
  const drawerCountEl = document.getElementById('cartDrawerCount');
  const container = document.getElementById('cartItemsContainer');
  const footer = document.getElementById('cartFooter');
  const subtotalEl = document.getElementById('cartSubtotal');
  const giftSection = document.getElementById('giftPackagingSection');

  if (countEl) countEl.textContent = cart.length;
  if (drawerCountEl) drawerCountEl.textContent = `${cart.length} Items`;

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-drawer">
        <span class="empty-icon">👜</span>
        <h4>Your bag is currently empty</h4>
        <p>Explore our handcrafted Sambalpuri bags and add your favorites!</p>
        <button class="btn btn-primary" onclick="closeDrawer()">Browse Collection</button>
      </div>
    `;
    if (giftSection) giftSection.style.display = 'none';
    if (footer) footer.style.display = 'none';
    return;
  }

  if (giftSection) giftSection.style.display = 'block';
  if (footer) footer.style.display = 'block';

  let itemsTotal = 0;
  container.innerHTML = cart.map((item, idx) => {
    itemsTotal += item.price;
    return `
      <div class="drawer-item">
        <img src="${item.image}" alt="${item.name}" class="drawer-item-img">
        <div class="drawer-item-details">
          <h4 class="drawer-item-title">${item.name}</h4>
          <p class="drawer-item-motif">${item.motif}</p>
          <div class="drawer-item-price">${formatPrice(item.price)}</div>
          <button class="drawer-item-remove" onclick="removeFromCart(${idx})">Remove</button>
        </div>
      </div>
    `;
  }).join('');

  const giftPriceInr = isGiftPackagingSelected ? (GIFT_PACKAGING ? GIFT_PACKAGING.priceInr : 199) : 0;
  const finalTotalInr = itemsTotal + giftPriceInr;

  if (subtotalEl) {
    subtotalEl.textContent = formatPrice(finalTotalInr);
  }

  // Setup WhatsApp & DM Order links with Gift Note integration
  const checkoutWhatsAppBtn = document.getElementById('checkoutWhatsAppBtn');
  const checkoutDMBtn = document.getElementById('checkoutDMBtn');

  const bagSummary = cart.map(item => `• ${item.name} (${formatPrice(item.price)})`).join('%0A');
  let giftSummary = '';
  if (isGiftPackagingSelected) {
    giftSummary = `%0A%0A🎁 Gift Packaging Included: +${formatPrice(giftPriceInr)}` +
      `%0A• Recipient: ${giftRecipient.trim() || 'Not specified'}` +
      `%0A• Handwritten Note: "${giftMessage.trim() || 'Handcrafted with love'}"`;
  }

  const waMsg = `Hi SambalKe team! I would like to place an order from your website:%0A%0A${bagSummary}${giftSummary}%0A%0AEstimated Total: ${formatPrice(finalTotalInr)} (${currentCurrency})%0A%0ACan you confirm availability and international/domestic shipping details?`;

  if (checkoutWhatsAppBtn) {
    checkoutWhatsAppBtn.onclick = () => {
      window.open(`https://wa.me/918971188019?text=${waMsg}`, '_blank');
    };
  }

  if (checkoutDMBtn) {
    checkoutDMBtn.onclick = () => {
      window.open(`https://www.instagram.com/sambal.ke/`, '_blank');
    };
  }
}

// ==========================================================================
// 7. Drawers & Navigation Handlers
// ==========================================================================
function setupDrawers() {
  const backdrop = document.getElementById('drawerBackdrop');
  const cartDrawer = document.getElementById('cartDrawer');
  const wishlistDrawer = document.getElementById('wishlistDrawer');

  const cartToggleBtn = document.getElementById('cartToggleBtn');
  const wishlistToggleBtn = document.getElementById('wishlistToggleBtn');
  const closeCartBtn = document.getElementById('closeCartDrawerBtn');
  const closeWishlistBtn = document.getElementById('closeWishlistDrawerBtn');

  if (cartToggleBtn) cartToggleBtn.onclick = openCartDrawer;
  if (wishlistToggleBtn) wishlistToggleBtn.onclick = openWishlistDrawer;
  if (closeCartBtn) closeCartBtn.onclick = closeDrawer;
  if (closeWishlistBtn) closeWishlistBtn.onclick = closeDrawer;
  if (backdrop) backdrop.onclick = closeDrawer;

  // Mobile menu toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }
}

function openCartDrawer() {
  closeDrawer();
  const backdrop = document.getElementById('drawerBackdrop');
  const drawer = document.getElementById('cartDrawer');
  if (backdrop) backdrop.classList.add('active');
  if (drawer) drawer.classList.add('open');
}

function openWishlistDrawer() {
  closeDrawer();
  updateWishlistUI();
  const backdrop = document.getElementById('drawerBackdrop');
  const drawer = document.getElementById('wishlistDrawer');
  if (backdrop) backdrop.classList.add('active');
  if (drawer) drawer.classList.add('open');
}

function closeDrawer() {
  const backdrop = document.getElementById('drawerBackdrop');
  const cartDrawer = document.getElementById('cartDrawer');
  const wishlistDrawer = document.getElementById('wishlistDrawer');
  if (backdrop) backdrop.classList.remove('active');
  if (cartDrawer) cartDrawer.classList.remove('open');
  if (wishlistDrawer) wishlistDrawer.classList.remove('open');
}

// ==========================================================================
// 8. Interactive Customization Configurator
// ==========================================================================
function setupConfigurator() {
  const previewImg = document.getElementById('customPreviewImg');
  if (!previewImg) return; // Customizer section removed

  const silhouetteBtns = document.querySelectorAll('#silhouetteOptions .chip');
  const motifBtns = document.querySelectorAll('#motifOptions .motif-chip');
  const strapBtns = document.querySelectorAll('#strapOptions .chip');
  const colorIndicator = document.getElementById('customColorIndicator');
  const titleEl = document.getElementById('customSummaryTitle');
  const motifEl = document.getElementById('customSummaryMotif');
  const strapEl = document.getElementById('customSummaryStrap');
  const priceEl = document.getElementById('customSummaryPrice');
  const sendBtn = document.getElementById('sendCustomWhatsAppBtn');

  // Silhouette Handler - Changes the bag shape while preserving the selected color
  silhouetteBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      silhouetteBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      customConfig.silhouette = btn.dataset.val;
      customConfig.price = parseInt(btn.dataset.price, 10);

      // Look up the exact image for this silhouette and currently chosen motif
      customConfig.image = getCustomConfigImage(customConfig.silhouette, customConfig.motif);
      if (previewImg) {
        previewImg.classList.add('switching');
        setTimeout(() => {
          previewImg.src = customConfig.image;
          previewImg.classList.remove('switching');
        }, 120);
      }
      updateConfigSummary();
    });
  });

  // Motif / Color Handler - Changes the color while KEEPING THE CURRENT SILHOUETTE!
  motifBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      motifBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      customConfig.motif = btn.dataset.motif;
      customConfig.color = btn.dataset.color;

      // Look up the image for the CURRENT silhouette with the NEW color!
      customConfig.image = getCustomConfigImage(customConfig.silhouette, customConfig.motif);
      if (previewImg) {
        previewImg.classList.add('switching');
        setTimeout(() => {
          previewImg.src = customConfig.image;
          previewImg.classList.remove('switching');
        }, 120);
      }
      updateConfigSummary();
    });
  });

  // Strap Handler
  strapBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      strapBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      customConfig.strap = btn.dataset.strap;
      updateConfigSummary();
    });
  });

  function updateConfigSummary() {
    let finalPrice = customConfig.price;
    if (customConfig.strap.includes('Dual')) finalPrice += 300;

    if (titleEl) titleEl.textContent = customConfig.silhouette;
    if (motifEl) motifEl.textContent = customConfig.motif;
    if (strapEl) strapEl.textContent = customConfig.strap;
    if (priceEl) priceEl.textContent = formatPrice(finalPrice);
    if (colorIndicator) colorIndicator.style.background = customConfig.color;
  }

  if (sendBtn) {
    sendBtn.addEventListener('click', () => {
      let finalPrice = customConfig.price;
      if (customConfig.strap.includes('Dual')) finalPrice += 300;

      const msg = `Hi SambalKe Studio! 👋 I would like to customize a handcrafted bag with the following details:%0A%0A` +
        `• Silhouette: ${customConfig.silhouette}%0A` +
        `• Handloom Motif: ${customConfig.motif}%0A` +
        `• Strap Finish: ${customConfig.strap}%0A` +
        `• Estimated Quote: ${formatPrice(finalPrice)} (${currentCurrency})%0A%0A` +
        `Could you share the available fabric cuts and delivery timeline?`;

      window.open(`https://wa.me/918971188019?text=${msg}`, '_blank');
    });
  }

  // Initial display format
  updateConfigSummary();
}

// ==========================================================================
// 9. Modals: Product Detail Quick View & Reel Player
// ==========================================================================
function openProductModal(prodId) {
  const prod = resolveItemById(prodId);
  if (!prod) return;

  const modal = document.getElementById('productModal');
  const content = document.getElementById('modalProductContent');
  if (!modal || !content) return;

  const isWishlisted = isItemWishlisted(prod.id);
  const discount = Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100);
  const tierKey = prod.tier;
  const tierInfo = appEditionPricing[tierKey];
  const badgeText = prod.tag || prod.badge || (tierInfo ? `${tierInfo.emoji || ''} ${tierInfo.name}`.trim() : (tierKey === 'luxe' ? '✨ Luxe' : '🌿 Premium'));
  const highlights = (prod.highlights && prod.highlights.length > 0) ? prod.highlights : [
    "100% Authentic Sambalpuri double ikat handloom weave",
    "Ergonomic crescent curve designed for comfortable all-day wear",
    "Supple vegan black leather shoulder strap with reinforced stitching",
    "Fair-wage direct artisan support preserving Odisha's 800-year craft"
  ];

  const activePrints = (typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA : []).filter(sw => sw.isActive !== false);

  content.innerHTML = `
    <div class="modal-img-col">
      <img src="${prod.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg'}" alt="${prod.name}">
    </div>
    <div class="modal-info-col">
      <div class="modal-badge-row">
        <span class="product-badge" style="position: static;">${badgeText}</span>
        <span class="product-origin">${prod.origin || 'Bargarh, Odisha, India'}</span>
      </div>

      <h2 class="modal-title">${prod.name}</h2>
      <p class="modal-motif">${prod.motif || prod.name} • ${prod.fabric || 'Authentic Handloom Cotton'}</p>

      <div class="modal-price-row">
        <span class="current-price" style="font-size: 1.75rem;">${formatPrice(prod.price)}</span>
        <span class="original-price" style="font-size: 1.15rem;">${formatPrice(prod.originalPrice)}</span>
        <span class="discount-badge">${discount}% OFF</span>
      </div>

      <p class="modal-desc">${prod.description || prod.desc || 'Artisanal Sambalpuri double ikat bag handcrafted by master weavers.'}</p>

      <div class="modal-spec-grid">
        <div class="spec-item">
          <strong>Dimensions</strong>
          <span>${prod.dimensions || '12in W x 8.5in H x 3.5in D'}</span>
        </div>
        <div class="spec-item">
          <strong>Fabric & Weave</strong>
          <span>${prod.fabric || 'Pure Cotton Handloom'}</span>
        </div>
        <div class="spec-item">
          <strong>Care / Handling</strong>
          <span>Handled with Love (Sambhal Ke)</span>
        </div>
        <div class="spec-item">
          <strong>Weaver Impact</strong>
          <span>Direct Fair Trade Support</span>
        </div>
      </div>

      <ul class="modal-highlights">
        ${highlights.map(h => `<li>${h}</li>`).join('')}
      </ul>

      <div class="modal-swatch-box" style="margin: 1.1rem 0; padding: 0.85rem; background: #FCFBF9; border: 1px solid var(--border-light); border-radius: var(--radius-md);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
          <label style="font-size: 0.85rem; font-weight: 600; color: var(--text-primary);">
            Choose From All ${activePrints.length} Weaves: <strong>${(prod.motif || prod.name).split('(')[0].trim()}</strong>
          </label>
          <span style="font-size: 0.75rem; font-weight: 700; color: ${tierKey === 'luxe' ? '#8C6203' : (tierKey === 'premium' ? '#2F5A35' : '#3730A3')}; background: ${tierKey === 'luxe' ? '#FAF2DA' : (tierKey === 'premium' ? '#EBF3EB' : '#EEF2FF')}; padding: 0.15rem 0.5rem; border-radius: var(--radius-full);">
            ${badgeText} (${formatPrice(prod.price)})
          </span>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.45rem; max-height: 120px; overflow-y: auto; padding: 0.25rem;">
          ${activePrints.map(sw => {
            const swTierInfo = appEditionPricing[sw.tier];
            const swTierName = swTierInfo ? swTierInfo.name : (sw.tier === 'luxe' ? 'Luxe' : 'Premium');
            return `
            <span class="swatch-circle ${sw.image === prod.image ? 'active' : ''}" 
                  style="width: 30px; height: 30px; background-image: url('${sw.swatch || sw.image || 'https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg'}');" 
                  title="${sw.name} (${swTierName} • ${formatPrice(sw.price)})" 
                  onclick="selectModalSwatch('${prod.id}', '${sw.id}')"></span>
            `;
          }).join('')}
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn btn-primary" style="flex: 1;" onclick="addToCart('${prod.id}'); closeProductModal();">
          Add to Bag
        </button>
        <button id="modalFavBtn-${prod.id}" class="btn ${isWishlisted ? 'btn-primary' : 'btn-outline'}" 
                style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.85rem 1.25rem;" 
                onclick="toggleWishlist('${prod.id}'); updateModalFavBtn('${prod.id}')"
                title="${isWishlisted ? 'Remove from Favorites' : 'Save to Favorites'}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          <span id="modalFavText-${prod.id}">${isWishlisted ? 'Saved' : 'Save to Favorites'}</span>
        </button>
        <a href="https://wa.me/918971188019?text=Hi%20SambalKe,%20I%20am%20interested%20in%20ordering%20the%20${encodeURIComponent(prod.name)}%20(${encodeURIComponent(formatPrice(prod.price))})." 
           target="_blank" rel="noopener" class="btn btn-whatsapp">
          Order on WhatsApp
        </a>
      </div>
    </div>
  `;

  modal.classList.add('active');
}

function updateModalFavBtn(prodId) {
  const btn = document.getElementById(`modalFavBtn-${prodId}`);
  const text = document.getElementById(`modalFavText-${prodId}`);
  if (!btn) return;
  const isWish = isItemWishlisted(prodId);
  const svg = btn.querySelector('svg');
  if (svg) {
    svg.setAttribute('fill', isWish ? 'currentColor' : 'none');
  }
  if (text) {
    text.textContent = isWish ? 'Saved in Favorites ❤️' : 'Save to Favorites';
  }
  btn.className = isWish ? 'btn btn-primary' : 'btn btn-outline';
  btn.title = isWish ? 'Remove from Favorites' : 'Save to Favorites';
}

function selectModalSwatch(prodId, swatchId) {
  openProductModal(swatchId);
  selectLuluPrint(swatchId);
}

function closeProductModal() {
  const modal = document.getElementById('productModal');
  if (modal) modal.classList.remove('active');
}

function openReelModal(reelId) {
  const reel = REELS_DATA.find(r => r.id === reelId);
  if (!reel) return;

  const modal = document.getElementById('reelModal');
  const content = document.getElementById('reelModalContent');
  if (!modal || !content) return;

  const targetUrl = reel.url || reel.instagramUrl || BRAND_DATA.instagramUrl || 'https://www.instagram.com/sambal.ke/';

  content.innerHTML = `
    <div class="reel-modal-video-wrap">
      ${reel.videoUrl ? `
        <video src="${reel.videoUrl}" controls autoplay playsinline poster="${reel.image}" style="width: 100%; height: 100%; object-fit: cover;"></video>
      ` : `
        <img src="${reel.image}" alt="${reel.title}">
        <div class="reel-play-sim">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </div>
      `}
      <div style="position: absolute; bottom: 15px; left: 15px; right: 15px; display: flex; align-items: center; justify-content: space-between; font-size: 0.8rem; background: rgba(0,0,0,0.5); padding: 0.5rem 0.8rem; border-radius: var(--radius-full); z-index: 2;">
        <span>🎵 ${reel.sound}</span>
        <span style="color: #FFD700;">★ Trending</span>
      </div>
    </div>
    <div class="reel-modal-caption-area">
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <img src="https://svmvajktxq5173vq.public.blob.vercel-storage.com/images/brand_logo.jpg" style="width: 28px; height: 28px; border-radius: 50%;" alt="SambalKe">
        <strong style="font-size: 0.9rem;">@sambal.ke</strong>
        <span style="color: #A8A29E; font-size: 0.75rem;">• Original Reel</span>
      </div>
      <p class="reel-modal-caption">${reel.caption}</p>
      
      <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
        <a href="${targetUrl}" target="_blank" rel="noopener" class="btn btn-secondary" style="flex: 1; padding: 0.6rem; font-size: 0.85rem; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
          Watch on Instagram ↗
        </a>
        <a href="#collection" class="btn btn-primary" style="flex: 1; padding: 0.6rem; font-size: 0.85rem;" onclick="closeReelModal()">
          Shop This Collection
        </a>
      </div>
    </div>
  `;

  modal.classList.add('active');
}

function closeReelModal() {
  const modal = document.getElementById('reelModal');
  if (modal) modal.classList.remove('active');
}

// Close modals when clicking outside
window.addEventListener('click', (e) => {
  const productModal = document.getElementById('productModal');
  const reelModal = document.getElementById('reelModal');
  if (e.target === productModal) closeProductModal();
  if (e.target === reelModal) closeReelModal();
});
