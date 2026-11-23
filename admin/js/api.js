/**
 * SambalKe Studio Manager — API, Cloud Database & Blob Storage Client
 */

// Toast Notifications
let toastTimer = null;
function showToast(msg, duration = 3000) {
  let toast = document.getElementById('adminToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'adminToast';
    toast.className = 'admin-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

// Live Cloud Database Status Indicator
function updateDbBadge(status, text) {
  const badge = document.getElementById('cloudDbBadge');
  const dot = document.getElementById('cloudDbDot');
  const label = document.getElementById('cloudDbText');
  window.AdminState.dbStatus = status;

  if (!badge || !dot || !label) return;

  if (status === 'connected') {
    badge.style.background = '#DCFCE7';
    badge.style.color = '#166534';
    badge.style.borderColor = '#86EFAC';
    dot.style.background = '#16A34A';
    label.textContent = text || 'Cloud DB: Connected';
  } else if (status === 'saving') {
    badge.style.background = '#FEF3C7';
    badge.style.color = '#92400E';
    badge.style.borderColor = '#FCD34D';
    dot.style.background = '#D97706';
    label.textContent = text || 'Saving to Cloud...';
  } else if (status === 'error') {
    badge.style.background = '#FEE2E2';
    badge.style.color = '#991B1B';
    badge.style.borderColor = '#FCA5A5';
    dot.style.background = '#DC2626';
    label.textContent = text || 'Cloud DB: Offline';
  }
}

// Load Data from LocalStorage, Neon Postgres, or Fallback to data.js
async function loadCatalogueData() {
  // 1. Load saved edition pricing
  const savedPricing = localStorage.getItem('sambalke_edition_pricing');
  if (savedPricing) {
    try {
      window.AdminState.editionPricing = JSON.parse(savedPricing);
    } catch (e) {
      console.warn("Could not parse saved edition pricing", e);
    }
  } else if (typeof PRICING_TIERS !== 'undefined') {
    window.AdminState.editionPricing.premium.price = PRICING_TIERS.PREMIUM_BASE || 2490;
    window.AdminState.editionPricing.premium.originalPrice = PRICING_TIERS.PREMIUM_ORIGINAL || Math.round(window.AdminState.editionPricing.premium.price * 1.2);
    window.AdminState.editionPricing.luxe.price = PRICING_TIERS.LUXE_BASE || 2990;
    window.AdminState.editionPricing.luxe.originalPrice = PRICING_TIERS.LUXE_ORIGINAL || Math.round(window.AdminState.editionPricing.luxe.price * 1.2);
    if (PRICING_TIERS.ALL_TIERS && typeof PRICING_TIERS.ALL_TIERS === 'object') {
      window.AdminState.editionPricing = { ...window.AdminState.editionPricing, ...PRICING_TIERS.ALL_TIERS };
    }
  }
  normalizeEditionPricing();

  // 2. Load Prints
  const savedPrints = localStorage.getItem('sambalke_custom_prints');
  if (savedPrints) {
    try {
      window.AdminState.printsList = JSON.parse(savedPrints);
    } catch (e) {
      window.AdminState.printsList = JSON.parse(JSON.stringify(typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA : []));
    }
  } else {
    window.AdminState.printsList = JSON.parse(JSON.stringify(typeof PRINTS_DATA !== 'undefined' ? PRINTS_DATA : []));
  }
  window.AdminState.printsList.forEach(p => sanitizeProductItemImages(p));

  // 3. Load Other Products
  const savedOther = localStorage.getItem('sambalke_custom_other_products');
  if (savedOther) {
    try {
      window.AdminState.otherProductsList = JSON.parse(savedOther);
    } catch (e) {
      window.AdminState.otherProductsList = JSON.parse(JSON.stringify(typeof OTHER_PRODUCTS_DATA !== 'undefined' ? OTHER_PRODUCTS_DATA : []));
    }
  } else {
    window.AdminState.otherProductsList = JSON.parse(JSON.stringify(typeof OTHER_PRODUCTS_DATA !== 'undefined' ? OTHER_PRODUCTS_DATA : []));
  }
  window.AdminState.otherProductsList.forEach(p => {
    sanitizeProductItemImages(p);
    if (!p.tier) p.tier = 'other';
  });

  // 4. Load Storefront Settings
  const savedStorefront = localStorage.getItem('sambalke_storefront_settings');
  if (savedStorefront) {
    try {
      window.AdminState.storefrontSettings = { ...window.AdminState.storefrontSettings, ...JSON.parse(savedStorefront) };
    } catch (e) {}
  }
  // Helper to expand combined sections and guarantee granular modular blocks
  function normalizeSectionsArray(rawSecs) {
    if (!Array.isArray(rawSecs) || rawSecs.length === 0) {
      return [
        { id: 'announcement', name: 'Top Announcement Bar', icon: '📢', visible: true, tag: 'Header' },
        { id: 'hero', name: 'Hero Banner & Headline', icon: '✨', visible: true, tag: 'Hero' },
        { id: 'collection', name: 'Everyday Crescent Studio', icon: '👜', visible: true, tag: 'Studio' },
        { id: 'other-products', name: 'Beyond Crescent: Complete Catalogue', icon: '🎒', visible: true, tag: 'Catalogue' },
        { id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: true, tag: 'Custom' },
        { id: 'heritage', name: 'Brand Story & Name Heritage', icon: '📜', visible: true, tag: 'Brand Lore' },
        { id: 'artisans', name: 'Master Artisans & Weavers Showcase', icon: '🧵', visible: true, tag: 'Artisans' },
        { id: 'craft-process', name: 'Loom to Luxury Craft Stages', icon: '⚙️', visible: true, tag: 'Process' },
        { id: 'reviews', name: 'Customer Testimonials (Carried by Women)', icon: '⭐', visible: true, tag: 'Social Proof' },
        { id: 'ig-feed', name: 'Live Instagram Feed & Community', icon: '📸', visible: true, tag: 'Community' },
        { id: 'gratitude', name: 'A Story Woven in Tradition (Brand Card)', icon: '💌', visible: true, tag: 'Story' },
        { id: 'reels', name: 'Trending Reels & Cultural Drops', icon: '🎬', visible: true, tag: 'Engagement' },
        { id: 'faq', name: 'Frequently Asked Questions (Care & FAQ)', icon: '❓', visible: true, tag: 'Support' }
      ];
    }

    let expanded = [];
    rawSecs.forEach(sec => {
      if (sec.id === 'collection') {
        expanded.push({ id: 'collection', name: 'Everyday Crescent Studio', icon: '👜', visible: sec.visible !== false, tag: 'Studio' });
      } else if (sec.id === 'other-products') {
        expanded.push({ id: 'other-products', name: 'Beyond Crescent: Complete Catalogue', icon: '🎒', visible: sec.visible !== false, tag: 'Catalogue' });
        if (!rawSecs.some(x => x.id === 'bespoke-banner')) {
          expanded.push({ id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: true, tag: 'Custom' });
        }
      } else if (sec.id === 'bespoke-banner') {
        expanded.push({ id: 'bespoke-banner', name: 'Bespoke Customization Banner', icon: '✂️', visible: sec.visible !== false, tag: 'Custom' });
      } else if (sec.id === 'heritage') {
        expanded.push({ id: 'heritage', name: 'Brand Story & Name Heritage', icon: '📜', visible: sec.visible !== false, tag: 'Brand Lore' });
        if (!rawSecs.some(x => x.id === 'artisans')) {
          expanded.push({ id: 'artisans', name: 'Master Artisans & Weavers Showcase', icon: '🧵', visible: true, tag: 'Artisans' });
        }
        if (!rawSecs.some(x => x.id === 'craft-process')) {
          expanded.push({ id: 'craft-process', name: 'Loom to Luxury Craft Stages', icon: '⚙️', visible: true, tag: 'Process' });
        }
      } else if (sec.id === 'artisans' || sec.id === 'craft-process') {
        expanded.push(sec);
      } else {
        expanded.push(sec);
      }
    });

    const gratItem = expanded.find(x => x.id === 'gratitude') || { id: 'gratitude', name: 'A Story Woven in Tradition (Brand Card)', icon: '💌', visible: true, tag: 'Story' };
    const reelsItem = expanded.find(x => x.id === 'reels') || { id: 'reels', name: 'Trending Reels & Cultural Drops', icon: '🎬', visible: true, tag: 'Engagement' };
    const faqItem = expanded.find(x => x.id === 'faq') || { id: 'faq', name: 'Frequently Asked Questions (Care & FAQ)', icon: '❓', visible: true, tag: 'Support' };
    expanded = expanded.filter(x => x.id !== 'gratitude' && x.id !== 'reels' && x.id !== 'faq');
    expanded.push(gratItem);
    expanded.push(reelsItem);
    expanded.push(faqItem);
    return expanded;
  }

  window.AdminState.storefrontSettings.sections = normalizeSectionsArray(window.AdminState.storefrontSettings.sections);

  // 5. Load Instagram Reels
  const savedReels = localStorage.getItem('sambalke_custom_reels');
  if (savedReels) {
    try { window.AdminState.reelsList = JSON.parse(savedReels); } catch (e) {}
  } else if (typeof REELS_DATA !== 'undefined' && Array.isArray(REELS_DATA)) {
    window.AdminState.reelsList = JSON.parse(JSON.stringify(REELS_DATA));
  }
  window.AdminState.reelsList.forEach(r => {
    if (r.image) r.image = resolveCdnUrl(r.image);
    if (!r.url) r.url = 'https://www.instagram.com/sambal.ke/';
  });

  // 6. Load Brand Story & Content
  const savedContent = localStorage.getItem('sambalke_brand_content');
  if (savedContent) {
    try { window.AdminState.brandContent = { ...window.AdminState.brandContent, ...JSON.parse(savedContent) }; } catch (e) {}
  } else {
    if (typeof BRAND_DATA !== 'undefined') {
      window.AdminState.brandContent.whatsappNumber = BRAND_DATA.whatsappNumber || window.AdminState.brandContent.whatsappNumber;
      window.AdminState.brandContent.instagramHandle = BRAND_DATA.handle || window.AdminState.brandContent.instagramHandle;
      window.AdminState.brandContent.instagramUrl = BRAND_DATA.instagramUrl || window.AdminState.brandContent.instagramUrl;
    }
    if (typeof ARTISAN_STORIES !== 'undefined') {
      window.AdminState.brandContent.originLocation = ARTISAN_STORIES.region || window.AdminState.brandContent.originLocation;
    }
  }

  // Ensure artisans, craftSteps, faqs defaults exist
  if (!Array.isArray(window.AdminState.brandContent.artisans) || window.AdminState.brandContent.artisans.length === 0) {
    window.AdminState.brandContent.artisans = [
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
    ];
  }
  if (!Array.isArray(window.AdminState.brandContent.craftSteps) || window.AdminState.brandContent.craftSteps.length === 0) {
    window.AdminState.brandContent.craftSteps = [
      { step: 1, title: "Yarn Selection & Reeling", desc: "Pure mulberry silk and high-twist combed cotton yarns are hand-reeled for structural longevity." },
      { step: 2, title: "Mathematical Bandha Tie-Dye", desc: "Yarns are bound with precision resist wraps and dipped in rich vat dyes, creating patterns directly in thread." },
      { step: 3, title: "Wooden Pit Loom Weaving", desc: "Master artisans align warp and weft millimeter-by-millimeter. Motifs are woven into the fabric's core." },
      { step: 4, title: "Architectural Bag Tailoring", desc: "Reinforced structured base, water-resistant interior lining, and solid antique brass YKK zips." }
    ];
  }
  if (!Array.isArray(window.AdminState.brandContent.faqs) || window.AdminState.brandContent.faqs.length === 0) {
    window.AdminState.brandContent.faqs = [
      { id: "faq-1", q: "How do I clean and care for my Sambalpuri Handloom Bag?", a: "Spot clean gently with a damp cotton cloth and mild cleanser. For deep restoration, professional dry cleaning is recommended. Store in your complimentary dust bag away from direct sunlight." },
      { id: "faq-2", q: "Are these authentic handloom weaves or digital prints?", a: "100% authentic hand-woven Sambalpuri Bandha (Ikat) crafted on traditional wooden pit looms by master weaver communities in Bargarh, Western Odisha." },
      { id: "faq-3", q: "What are your shipping timelines across India?", a: "Ready pieces dispatch within 24–48 hours. Express courier delivers across metropolitan cities in 2–4 business days, and rest of India in 4–6 business days." },
      { id: "faq-4", q: "Can I place a customized corporate or festive gift order?", a: "Yes! We craft bespoke gift hampers, corporate artisan sets, and personalized monogramming for bulk orders. Contact us directly on WhatsApp." }
    ];
  }

  // Highlight check
  if (![...window.AdminState.printsList, ...window.AdminState.otherProductsList].some(p => p.isHighlighted === true) && window.AdminState.printsList.length > 0) {
    const defaultHighlight = window.AdminState.printsList.find(p => p.id === 'luxe-crimson-passapalli' || p.name === 'Crimson Passapalli') || window.AdminState.printsList[0];
    if (defaultHighlight) defaultHighlight.isHighlighted = true;
  }

  // 7. Asynchronously fetch live catalogue from Neon Postgres API (cache-busted)
  try {
    const resp = await fetch(`/api/products?t=${Date.now()}`);
    if (resp.ok) {
      const cloudData = await resp.json();
      let updated = false;

      if (cloudData.edition_pricing && typeof cloudData.edition_pricing === 'object') {
        window.AdminState.editionPricing = { ...window.AdminState.editionPricing, ...cloudData.edition_pricing };
        normalizeEditionPricing();
        localStorage.setItem('sambalke_edition_pricing', JSON.stringify(window.AdminState.editionPricing));
        updated = true;
      }

      if (cloudData.prints && Array.isArray(cloudData.prints) && cloudData.prints.length > 0) {
        window.AdminState.printsList = cloudData.prints;
        window.AdminState.printsList.forEach(p => sanitizeProductItemImages(p));
        localStorage.setItem('sambalke_custom_prints', JSON.stringify(window.AdminState.printsList));
        updated = true;
      }

      if (cloudData.other_products && Array.isArray(cloudData.other_products) && cloudData.other_products.length > 0) {
        window.AdminState.otherProductsList = cloudData.other_products;
        window.AdminState.otherProductsList.forEach(p => {
          sanitizeProductItemImages(p);
          if (!p.tier) p.tier = 'other';
        });
        localStorage.setItem('sambalke_custom_other_products', JSON.stringify(window.AdminState.otherProductsList));
        updated = true;
      }

      if (cloudData.storefront_settings && typeof cloudData.storefront_settings === 'object') {
        window.AdminState.storefrontSettings = { ...window.AdminState.storefrontSettings, ...cloudData.storefront_settings };
        if (typeof normalizeSectionsArray === 'function') {
          window.AdminState.storefrontSettings.sections = normalizeSectionsArray(window.AdminState.storefrontSettings.sections);
        }
        localStorage.setItem('sambalke_storefront_settings', JSON.stringify(window.AdminState.storefrontSettings));
        updated = true;
      }

      if (cloudData.reels && Array.isArray(cloudData.reels) && cloudData.reels.length > 0) {
        window.AdminState.reelsList = cloudData.reels;
        window.AdminState.reelsList.forEach(r => { if (r.image) r.image = resolveCdnUrl(r.image); });
        localStorage.setItem('sambalke_custom_reels', JSON.stringify(window.AdminState.reelsList));
        updated = true;
      }

      if (cloudData.brand_content && typeof cloudData.brand_content === 'object') {
        window.AdminState.brandContent = { ...window.AdminState.brandContent, ...cloudData.brand_content };
        localStorage.setItem('sambalke_brand_content', JSON.stringify(window.AdminState.brandContent));
        updated = true;
      }

      window.AdminState.lastSyncTime = cloudData.updated_at || new Date().toISOString();
      updateDbBadge('connected', 'Cloud DB: Connected & Synced');

      if (updated) {
        if (typeof renderSidebarList === 'function') renderSidebarList();
        if (typeof renderAllTierDropdownsAndButtons === 'function') renderAllTierDropdownsAndButtons();
        if (typeof renderCategoriesTab === 'function') renderCategoriesTab();
        if (typeof renderStorefrontTab === 'function') renderStorefrontTab();
        if (typeof renderReelsTab === 'function') renderReelsTab();
        if (typeof renderContentTab === 'function') renderContentTab();
        if (typeof updateMetrics === 'function') updateMetrics();

        if (window.AdminState.activeItem) {
          const fresh = window.AdminState.printsList.find(p => p.id === window.AdminState.activeItem.id) ||
                        window.AdminState.otherProductsList.find(p => p.id === window.AdminState.activeItem.id);
          if (fresh && typeof selectProduct === 'function') selectProduct(fresh);
        } else if (window.AdminState.printsList.length > 0 && typeof selectProduct === 'function') {
          selectProduct(window.AdminState.printsList[0]);
        }
      }
    } else {
      const err = await resp.json().catch(() => ({}));
      updateDbBadge('error', 'Cloud DB: ' + (err.error || `HTTP ${resp.status}`));
    }
  } catch (err) {
    console.log("Using local/cached catalogue data (offline or local preview)", err);
    updateDbBadge('error', 'Cloud DB: Offline / Local Mode');
  }
}

// Push All Changes to Neon Postgres & LocalStorage
async function saveAllChanges(isSilent = false) {
  if (formSaveTimer) {
    clearTimeout(formSaveTimer);
    formSaveTimer = null;
  }

  // 1. Always save in browser localStorage as immediate local cache
  localStorage.setItem('sambalke_custom_prints', JSON.stringify(window.AdminState.printsList));
  localStorage.setItem('sambalke_custom_other_products', JSON.stringify(window.AdminState.otherProductsList));
  localStorage.setItem('sambalke_edition_pricing', JSON.stringify(window.AdminState.editionPricing));
  localStorage.setItem('sambalke_storefront_settings', JSON.stringify(window.AdminState.storefrontSettings));
  localStorage.setItem('sambalke_custom_reels', JSON.stringify(window.AdminState.reelsList));
  localStorage.setItem('sambalke_brand_content', JSON.stringify(window.AdminState.brandContent));
  if (Array.isArray(window.AdminState.ordersList)) {
    localStorage.setItem('sambalke_orders', JSON.stringify(window.AdminState.ordersList));
    if (typeof saveOrdersData === 'function') saveOrdersData(true);
  }

  // Immediate visual feedback on save
  if (!isSilent) showToast('✓ Changes saved');

  // 2. Push to cloud Neon Postgres Database via /api/products
  const creds = getAdminCredentials();
  updateDbBadge('saving', 'Saving to Cloud...');

  try {
    const resp = await fetch(`/api/products?t=${Date.now()}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${creds.password}`
      },
      body: JSON.stringify({
        prints: window.AdminState.printsList,
        other_products: window.AdminState.otherProductsList,
        edition_pricing: window.AdminState.editionPricing,
        storefront_settings: window.AdminState.storefrontSettings,
        reels: window.AdminState.reelsList,
        brand_content: window.AdminState.brandContent
      })
    });

    if (resp.ok) {
      window.AdminState.lastSyncTime = new Date().toISOString();
      updateDbBadge('connected', 'Cloud DB: Saved & Synced');
      if (!isSilent) showToast('✓ Saved & synced to live storefront');
    } else {
      const err = await resp.json().catch(() => ({}));
      const errMsg = err.error || `HTTP ${resp.status}`;
      updateDbBadge('error', `Cloud Save: ${errMsg}`);
      if (!isSilent) showToast(`⚠️ Cloud Sync: ${errMsg}`);
    }
  } catch (err) {
    updateDbBadge('error', 'Cloud DB: Network Offline');
    if (!isSilent) showToast('✓ Saved locally in browser');
  }
}

// Debounced Auto-Save
let formSaveTimer = null;
function debouncedSaveAllChanges(isSilent = false) {
  if (formSaveTimer) clearTimeout(formSaveTimer);
  formSaveTimer = setTimeout(() => {
    saveAllChanges(isSilent);
  }, 1000);
}

// Stream File Upload directly to Vercel Blob via /api/upload
async function uploadFileToBlob(file) {
  const creds = getAdminCredentials();
  const resp = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${creds.password}`,
      'x-filename': file.name
    },
    body: file
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error || `Upload failed with HTTP ${resp.status}`);
  }

  const result = await resp.json();
  return result.url;
}

// Export updated data.js to download & commit to Git
function exportDataJs() {
  const pricingData = {
    PREMIUM_BASE: window.AdminState.editionPricing.premium?.price || 2490,
    PREMIUM_ORIGINAL: window.AdminState.editionPricing.premium?.originalPrice || 2990,
    LUXE_BASE: window.AdminState.editionPricing.luxe?.price || 2990,
    LUXE_ORIGINAL: window.AdminState.editionPricing.luxe?.originalPrice || 3590,
    ALL_TIERS: window.AdminState.editionPricing
  };

  const brandData = {
    name: "SambalKe",
    tagline: window.AdminState.storefrontSettings.heroHeadline || "Sambalpuri, Reimagined.",
    bio: window.AdminState.storefrontSettings.heroSubhead || "Modern handbags • Handmade with love • Rooted in Odisha",
    handle: window.AdminState.brandContent.instagramHandle || "@sambal.ke",
    instagramUrl: window.AdminState.brandContent.instagramUrl || "https://www.instagram.com/sambal.ke/",
    whatsappNumber: window.AdminState.brandContent.whatsappNumber || "918971188019",
    origin: window.AdminState.brandContent.originLocation || "Bargarh & Western Odisha, India"
  };

  const artisanStories = {
    region: window.AdminState.brandContent.originLocation || "Bargarh, Western Odisha",
    craft: "Bandha Kala (Double Ikat Weaving)",
    heritageYears: "800+",
    ethos: window.AdminState.brandContent.storyLead || "Every SambalKe bag is woven on traditional wooden pit looms.",
    weaverImpact: window.AdminState.brandContent.point3Desc || "100% fair wages directly to artisan families, preserving intangible cultural heritage."
  };

  const fileContent = `// SambalKe Handcrafted Luxury — Product & Brand Database
// Auto-generated from Studio Manager on ${new Date().toLocaleString()}

const BRAND_DATA = ${JSON.stringify(brandData, null, 2)};

const CURRENCIES = ${JSON.stringify(typeof CURRENCIES !== 'undefined' ? CURRENCIES : {}, null, 2)};

const GIFT_PACKAGING = ${JSON.stringify(typeof GIFT_PACKAGING !== 'undefined' ? GIFT_PACKAGING : {}, null, 2)};

const REELS_DATA = ${JSON.stringify(window.AdminState.reelsList, null, 2)};

const PRICING_TIERS = ${JSON.stringify(pricingData, null, 2)};

const PRINTS_DATA = ${JSON.stringify(window.AdminState.printsList, null, 2)};

const PRODUCTS_DATA = PRINTS_DATA;

const OTHER_PRODUCTS_DATA = ${JSON.stringify(window.AdminState.otherProductsList, null, 2)};

const ARTISAN_STORIES = ${JSON.stringify(artisanStories, null, 2)};
`;

  const blob = new Blob([fileContent], { type: 'text/javascript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'data.js';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('✓ data.js downloaded. Commit to Git repository to make changes permanent offline.');
}
