// SambalKe Official Data - Extracted & Curated from @sambal.ke
const BRAND_DATA = {
  name: "SambalKe",
  tagline: "Sambalpuri, Reimagined.",
  bio: "Modern handbags • Handmade with love • Rooted in Odisha | Made for the modern you",
  handle: "@sambal.ke",
  instagramUrl: "https://www.instagram.com/sambal.ke/",
  whatsappNumber: "918971188019",
  origin: "Bargarh & Western Odisha, India"
};

const CURRENCIES = {
  INR: { symbol: "₹", rate: 1, label: "₹ INR" },
  USD: { symbol: "$", rate: 2 / 90, label: "$ USD" } // Conversion: (INR / 90) + 100% markup = INR / 45
};

const GIFT_PACKAGING = {
  priceInr: 199,
  title: "Heritage Gift Box & Handwritten Note",
  description: "Rigid keepsake box, golden zari ribbon & personalized calligraphy card."
};

const REELS_DATA = [
  {
    id: "reel-1",
    title: "Hey, Stop Scrolling!",
    quote: "Look at what happens when beautiful Sambalpuri textiles meet a little creativity and a whole lot of love! ✨",
    tag: "Brand Intro",
    caption: "From statement crescent hobos to everyday sling bags, from traditional prints to customised school bags — we’re bringing our love for Sambalpuri art into bags you can carry everywhere. Every print has a story. Every bag has a little piece of Odisha.",
    sound: "SambalKe Original • Artisan Loom Beats",
    image: "images/product_1.jpg",
    views: "14.2K",
    likes: "1.8K",
    badge: "Trending Reel"
  },
  {
    id: "reel-2",
    title: "Corporate Girlies: Work Bag Upgrade",
    quote: "Power dressing, but make it Sambalpuri. 🤎✨ Meeting-ready with cultural pride.",
    tag: "Workwear",
    caption: "For the woman who walks into meetings with confidence, builds her own dreams, and loves a little individuality in everything she wears. Meet your new statement bag — Konark Chakra inspired by the rich history of Odisha textiles. Because tradition doesn't belong only at festivals. It deserves a place in your 9-to-5, too.",
    sound: "Trending Corporate Chic • Aesthetic Vibe",
    image: "images/product_3.jpg",
    views: "28.5K",
    likes: "3.4K",
    badge: "Viral"
  },
  {
    id: "reel-3",
    title: "Dilruba Dilnasheen Vibes",
    quote: "Some love stories are written in the stars. Ours are woven in Sambalpuri threads. ❤️👜",
    tag: "Heritage",
    caption: "A little tradition, a little drama, a whole lot of colour! From the beautiful looms of Western Odisha to handbags that deserve the spotlight, SambalKe is all about carrying a piece of our heritage with style.",
    sound: "Dilruba Dilnasheen • Handloom Remix",
    image: "images/product_4.jpg",
    views: "19.8K",
    likes: "2.6K",
    badge: "Most Loved"
  },
  {
    id: "reel-4",
    title: "Dress bhi Gulabi, Bag bhi Gulabi",
    quote: "Regal Bloom hai haath mein, toh nazrein toh rukengi hi janaab… 👜🌸",
    tag: "Festive Bloom",
    caption: "Gulaabi hai aankhein hamari... Jo judge kar rahein kyu nahi aa rahi order tumhari? Regal Bloom is made to be noticed. Crafted with pure Sambalpuri floral handloom weave.",
    sound: "Gulabi Aankhen Acoustic Vibe",
    image: "images/product_2.jpg",
    views: "22.1K",
    likes: "2.9K",
    badge: "Fan Favorite"
  },
  {
    id: "reel-5",
    title: "A Little Potli, A Lot of Festive Magic",
    quote: "Made for Navratri, Garba nights & celebrations where you want to add cultural charm 🪷",
    tag: "Festive Special",
    caption: "Our festive potlis bring a touch of tradition with a whole lot of SambalKe charm. Your festive look deserves its own little statement. Limited artisan pieces woven in pure Bandha.",
    sound: "Festive Dhol & Shehnai Harmony",
    image: "images/product_5.jpg",
    views: "16.4K",
    likes: "2.1K",
    badge: "Limited Edition"
  },
  {
    id: "reel-6",
    title: "Bestseller in Motion: Hirak Arc",
    quote: "Structured arc silhouette meets timeless Odisha handloom luxury. 🌾",
    tag: "Bestseller",
    caption: "The Hirak Arc is an architectural ode to Odisha's heritage. Hand-tied Bandha threads woven on wooden looms, transformed into a chic ergonomic luxury bag.",
    sound: "Artisan Looms of Bargarh • Ambient",
    image: "images/product_6.jpg",
    views: "31.0K",
    likes: "4.2K",
    badge: "Bestseller"
  }
];

// Pricing Tiers Definition
const PRICING_TIERS = {
  PREMIUM_BASE: 2490,
  LUXE_MULTIPLIER: 1.20, // Lux is 20% more expensive
  LUXE_BASE: 2990
};

const PRINTS_DATA = [
  {
    "id": "luxe-chilika-migration",
    "name": "Chilika Migration",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_chilika_migration.jpg",
    "swatch": "images/swatches/swatch_luxe_chilika_migration.jpg",
    "desc": "Migratory waterbird & geometric bandha motifs in deep indigo",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-crimson-passapalli",
    "name": "Crimson Passapalli",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_crimson_passapalli.jpg",
    "swatch": "images/swatches/swatch_luxe_crimson_passapalli.jpg",
    "desc": "Classic heritage checkered royal red and ivory weave",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-espresso-passapalli",
    "name": "Espresso Passapalli",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_espresso_passapalli.jpg",
    "swatch": "images/swatches/swatch_luxe_espresso_passapalli.jpg",
    "desc": "Decadent deep coffee and cream checkered weave",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-fern-tara",
    "name": "Fern Tara",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_fern_tara.jpg",
    "swatch": "images/swatches/swatch_luxe_fern_tara.jpg",
    "desc": "Forest canopy fern fronds and celestial star lattice",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-marigold-magic",
    "name": "Marigold Magic",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_marigold_magic.jpg",
    "swatch": "images/swatches/swatch_luxe_marigold_magic.jpg",
    "desc": "Festive golden marigold floral Ikat on saffron orange",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-neel-chakra",
    "name": "Neel Chakra",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_neel_chakra.jpg",
    "swatch": "images/swatches/swatch_luxe_neel_chakra.jpg",
    "desc": "Sacred Konark chakra wheels on midnight indigo weave",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-ocean-motif",
    "name": "Ocean Motif",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_ocean_motif.jpg",
    "swatch": "images/swatches/swatch_luxe_ocean_motif.jpg",
    "desc": "Rippling coastal wave patterns of the Bay of Bengal",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-pink-tribe",
    "name": "Pink Tribe",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_pink_tribe.jpg",
    "swatch": "images/swatches/swatch_luxe_pink_tribe.jpg",
    "desc": "Tribal ethnic geometric ikat in vibrant fuchsia pink",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-rose-checkers",
    "name": "Rose Checkers",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_rose_checkers.jpg",
    "swatch": "images/swatches/swatch_luxe_rose_checkers.jpg",
    "desc": "Subtle blush rose and terracotta checkboard bandha",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-sage-tara",
    "name": "Sage Tara",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_sage_tara.jpg",
    "swatch": "images/swatches/swatch_luxe_sage_tara.jpg",
    "desc": "Serene sage green celestial stars on muted charcoal",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-sambalpuri-galaxy",
    "name": "Sambalpuri Galaxy",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_sambalpuri_galaxy.jpg",
    "swatch": "images/swatches/swatch_luxe_sambalpuri_galaxy.jpg",
    "desc": "Cosmic starry night Ikat weave in deep obsidian navy",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-scarlet-panel",
    "name": "Scarlet Panel",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_scarlet_panel.jpg",
    "swatch": "images/swatches/swatch_luxe_scarlet_panel.jpg",
    "desc": "Bold architectural scarlet temple panels with zari finish",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-shishu-bhalu",
    "name": "Shishu Bhalu",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_shishu_bhalu.jpg",
    "swatch": "images/swatches/swatch_luxe_shishu_bhalu.jpg",
    "desc": "Whimsical bear cub tribal motifs in organic cotton-silk",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-smokey-padma",
    "name": "Smokey Padma",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_smokey_padma.jpg",
    "swatch": "images/swatches/swatch_luxe_smokey_padma.jpg",
    "desc": "Sacred lotus pond motifs on smokey slate grey weave",
    "badge": "Luxe Tier"
  },
  {
    "id": "luxe-swarna-jhoti",
    "name": "Swarna Jhoti",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_swarna_jhoti.jpg",
    "swatch": "images/swatches/swatch_luxe_swarna_jhoti.jpg",
    "desc": "Traditional Odia jhoti chita folk art woven in zari threads",
    "badge": "Luxe Tier"
  },
  {
    "id": "prem-blueberry-lattice",
    "name": "Blueberry Lattice",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_blueberrylattice.jpg",
    "swatch": "images/swatches/swatch_prem_blueberrylattice.jpg",
    "desc": "Electric blueberry and white checkered lattice weave",
    "badge": "Winter Sweet"
  },
  {
    "id": "prem-forest-and-fire",
    "name": "Forest & Fire",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_forest_and_fire.jpg",
    "swatch": "images/swatches/swatch_prem_forest_and_fire.jpg",
    "desc": "Contrasting emerald moss and blazing vermilion red ikat",
    "badge": "Winter Sweet"
  },
  {
    "id": "prem-licorice-zari",
    "name": "Licorice Zari",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_licorice_zari.jpg",
    "swatch": "images/swatches/swatch_prem_licorice_zari.jpg",
    "desc": "Midnight jet-black bandha with subtle golden zari borders",
    "badge": "Winter Sweet"
  },
  {
    "id": "prem-red-velvet-lattice",
    "name": "Red Velvet Lattice",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_red_velvet_lattice.jpg",
    "swatch": "images/swatches/swatch_prem_red_velvet_lattice.jpg",
    "desc": "Rich crimson passapalli lattice on organic cotton",
    "badge": "Winter Sweet"
  },
  {
    "id": "prem-strawberry-lattice",
    "name": "Strawberry Lattice",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_strawberry_lattice.jpg",
    "swatch": "images/swatches/swatch_prem_strawberry_lattice.jpg",
    "desc": "Sweet strawberry pink and cream geometric grid",
    "badge": "Winter Sweet"
  },
  {
    "id": "prem-strawberry-zari",
    "name": "Strawberry Zari",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_strawberry_zari.jpg",
    "swatch": "images/swatches/swatch_prem_strawberry_zari.jpg",
    "desc": "Fuchsia strawberry weave punctuated by metallic gold zari",
    "badge": "Winter Sweet"
  },
  {
    "id": "prem-blush-tara",
    "name": "Blush Tara",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_blush_tara.png",
    "swatch": "images/swatches/swatch_prem_blush_tara.jpg",
    "desc": "Delicate blush pink stars on artisan cotton weave",
    "badge": "Heritage"
  },
  {
    "id": "prem-classic-pasapalli",
    "name": "Classic Pasapalli",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_classic_pasapalli.png",
    "swatch": "images/swatches/swatch_prem_classic_pasapalli.jpg",
    "desc": "Traditional monochrome temple chessboard bandha",
    "badge": "Heritage"
  },
  {
    "id": "prem-crimson-jaal",
    "name": "Crimson Jaal",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_crimson_jaal.png",
    "swatch": "images/swatches/swatch_prem_crimson_jaal.jpg",
    "desc": "Intricate floral jaal trellis in crimson red silk-cotton",
    "badge": "Heritage"
  },
  {
    "id": "prem-floral-duet",
    "name": "Floral Duet",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_floral_duet.png",
    "swatch": "images/swatches/swatch_prem_floral_duet.jpg",
    "desc": "Harmonious two-tone botanical ikat weave",
    "badge": "Heritage"
  },
  {
    "id": "prem-grameen-crescent",
    "name": "Grameen Crescent",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_grameen_crescent.png",
    "swatch": "images/swatches/swatch_prem_grameen_crescent.jpg",
    "desc": "Rustic pastoral motifs from Bargarh weaver villages",
    "badge": "Heritage"
  },
  {
    "id": "prem-hirak-arc",
    "name": "Hirak Arc",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_hirak_arc.png",
    "swatch": "images/swatches/swatch_prem_hirak_arc.jpg",
    "desc": "Architectural diamond-lattice bandha weave",
    "badge": "Heritage"
  },
  {
    "id": "prem-indiered-checks",
    "name": "IndieRed Checks",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_indiered_checks.png",
    "swatch": "images/swatches/swatch_prem_indiered_checks.jpg",
    "desc": "Vibrant scarlet checks on handloom cotton",
    "badge": "Heritage"
  },
  {
    "id": "prem-konark-chakra",
    "name": "Konark Chakra",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_konark_chakra.png",
    "swatch": "images/swatches/swatch_prem_konark_chakra.jpg",
    "desc": "Ancient Konark Sun Temple chariot wheel motif",
    "badge": "Heritage"
  },
  {
    "id": "prem-kuteer-crescent",
    "name": "Kuteer Crescent",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_kuteer_crescent.png",
    "swatch": "images/swatches/swatch_prem_kuteer_crescent.jpg",
    "desc": "Artisan cottage weave in warm earthy terracotta",
    "badge": "Heritage"
  },
  {
    "id": "prem-neel-tara",
    "name": "Neel Tara",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_neel_tara.png",
    "swatch": "images/swatches/swatch_prem_neel_tara.jpg",
    "desc": "Brilliant azure blue celestial star ikat",
    "badge": "Heritage"
  },
  {
    "id": "prem-regal-bloom",
    "name": "Regal Bloom",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_regal_bloom.png",
    "swatch": "images/swatches/swatch_prem_regal_bloom.jpg",
    "desc": "Opulent floral blossom motifs on festive magenta",
    "badge": "Heritage"
  },
  {
    "id": "prem-rekha-bandha",
    "name": "Rekha Bandha",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_rekha_bandha.png",
    "swatch": "images/swatches/swatch_prem_rekha_bandha.jpg",
    "desc": "Minimalist linear ikat stripes in contrast tones",
    "badge": "Heritage"
  },
  {
    "id": "prem-tribal-tale",
    "name": "Tribal Tale",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_tribal_tale.png",
    "swatch": "images/swatches/swatch_prem_tribal_tale.jpg",
    "desc": "Folk storytelling motifs of Western Odisha artisans",
    "badge": "Heritage"
  },
  {
    "id": "prem-van-katha",
    "name": "Van Katha",
    "tier": "premium",
    "price": 2490,
    "originalPrice": 2990,
    "image": "images/products/prem_van_katha.png",
    "swatch": "images/swatches/swatch_prem_van_katha.jpg",
    "desc": "Forest lore botanical weave in earthy forest green",
    "badge": "Heritage"
  }
];


const PRODUCTS_DATA = [
  {
    id: "prod-crescent",
    name: "Signature Crescent Hobo",
    collection: "crescent",
    tag: "Lululemon-Style Custom Weaves",
    tier: "luxe",
    price: 2990,
    originalPrice: 3590,
    image: "images/products/luxe_chilika_migration.jpg",
    swatch: "images/swatches/swatch_luxe_chilika_migration.jpg",
    rating: 5.0,
    reviewsCount: 142,
    motif: "Chilika Migration (35 Weaves Available)",
    fabric: "Authentic Sambalpuri Bandha Ikat",
    origin: "Handwoven in Bargarh, Western Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Our iconic ergonomic crescent silhouette in 35 authentic Sambalpuri Bandha Ikat weaves. Features an ultra-comfortable shoulder drop, premium hardware, and your choice of curated Luxe Edition weaves (+20%) or timeless Premium Collection handlooms.",
    swatches: PRINTS_DATA,
    highlights: [
      "Available in 35 authentic Sambalpuri handloom weaves",
      "Interactive Lululemon-style print swatches with instant image & price swap",
      "Premium Collection at ₹2,490 and Luxe Tier (+20%) at ₹2,990",
      "Reinforced leather strap, interior phone slip & brass zip"
    ]
  },
  {
    id: "prod-2",
    name: "Matcha Passapalli",
    collection: "crescent",
    tag: "New Arrival",
    price: 3499,
    originalPrice: 4200,
    image: "images/prod_matcha.jpg",
    rating: 5.0,
    reviewsCount: 24,
    motif: "Forest Canopy & Geometric Stars",
    fabric: "Pure Organic Sambalpuri Cotton",
    origin: "Handcrafted by Bargarh Artisans",
    dimensions: "12\" W x 8.5\" H x 3.5\" D",
    description: "Earthy yet vibrantly modern, the Matcha Passapalli is a celebration of contrasting colors. A harmonious blend of moss green, muted slate grey, and warm terracotta blocks punctuated by traditional geometric star motifs.",
    highlights: [
      "Natural plant-inspired dye palette",
      "Lightweight yet remarkably durable handloom weave",
      "Comfort-fit shoulder drop",
      "Zero fast-fashion guilt: 100% biodegradable artisan fabric"
    ]
  },
  {
    id: "prod-3",
    name: "Konark Chakra Work Tote",
    collection: "work",
    tag: "Power Dresser",
    price: 4499,
    originalPrice: 5500,
    image: "images/prod_konark_tote.jpg",
    rating: 4.9,
    reviewsCount: 52,
    motif: "Sun Temple Wheel & Geometric Bandha",
    fabric: "Reinforced Sambalpuri Handloom Canvas",
    origin: "Artisanal Weavers of Western Odisha",
    dimensions: "15.5\" W x 11.5\" H x 4.5\" D (Fits up to 14\" Laptop)",
    description: "Corporate girlies, your work bag just got a cultural upgrade! Power dressing meets Sambalpuri tradition. Designed for the modern woman who walks into boardroom meetings with confidence and pride.",
    highlights: [
      "Padded laptop sleeve (fits MacBook Pro 13\" / 14\")",
      "Key leash, pen slots & zipped safety partition",
      "Sturdy structured base with protective brass studs",
      "Elevates formal shirts, blazers & Indian formals"
    ]
  },
  {
    id: "prod-4",
    name: "Hirak Arc Luxury Bag",
    collection: "bestseller",
    tag: "All-Time Bestseller",
    price: 3899,
    originalPrice: 4800,
    image: "images/prod_hirak_arc.jpg",
    rating: 5.0,
    reviewsCount: 79,
    motif: "Hirakud Ripple & Traditional Bandha",
    fabric: "High-Count Sambalpuri Ikat Cotton",
    origin: "Handcrafted in Western Odisha",
    dimensions: "11\" W x 9\" H x 3\" D",
    description: "Our undisputed bestseller. The Hirak Arc represents handloom luxury at its zenith, featuring a sculptured architectural silhouette that transitions seamlessly from brunch dates to gala evenings.",
    highlights: [
      "Sculpted architectural crescent profile",
      "Signature brass hardware engraved with SambalKe insignia",
      "Dual convertible strap (shoulder & crossbody)",
      "Praised by over 100+ Instagram community members"
    ]
  },
  {
    id: "prod-5",
    name: "Regal Bloom Statement",
    collection: "festive",
    tag: "Trending on Reels",
    price: 3699,
    originalPrice: 4500,
    image: "images/prod_regal_bloom.jpg",
    rating: 4.8,
    reviewsCount: 31,
    motif: "Sambalpuri Floral Phool Jaal",
    fabric: "Vibrant Fuchsia & Gold Silk-Blend Bandha",
    origin: "Weft-tied by Master Craftsmen",
    dimensions: "11.5\" W x 8\" H x 3.5\" D",
    description: "'Dress bhi gulabi, bag bhi gulabi... Regal Bloom hai haath mein, toh nazrein toh rukengi hi!' A head-turning statement piece made for celebrations, date nights, and whenever you want the spotlight.",
    highlights: [
      "Intricate floral Bandha weave rarely found in modern accessories",
      "Vibrant festive magenta and shimmering accents",
      "Smooth glide metallic zipper",
      "Pairs impeccably with sarees, lehengas & western eveningwear"
    ]
  },
  {
    id: "prod-6",
    name: "Crimson Jaal Crescent",
    collection: "crescent",
    tag: "Artisan Classic",
    price: 3299,
    originalPrice: 3999,
    image: "images/prod_crimson_jaal.jpg",
    rating: 4.9,
    reviewsCount: 43,
    motif: "Traditional Jaal Lattice & Temple Border",
    fabric: "Pure Odisha Handloom Cotton",
    origin: "Bargarh District, Odisha",
    dimensions: "12\" W x 8.5\" H x 3.5\" D",
    description: "The Crimson Jaal embodies the legendary check patterns of Sambalpuri handloom. By carrying this bag, you directly contribute towards fulfilling an Odisha weaver's and artisan's dream.",
    highlights: [
      "Iconic Sambalpuri check lattice motif",
      "Feather-light weight for effortless everyday carrying",
      "Lined with water-resistant cotton twill",
      "Handmade with love and ethical fair-wage trade"
    ]
  },
  {
    id: "prod-7",
    name: "Festive Bandha Potli",
    collection: "festive",
    tag: "Festive Magic",
    price: 2199,
    originalPrice: 2800,
    image: "images/prod_festive_potli.jpg",
    rating: 4.9,
    reviewsCount: 29,
    motif: "Traditional Bandha & Zari Tassels",
    fabric: "Sambalpuri Silk Ikat with Artisan Latkan",
    origin: "Handcrafted in Odisha",
    dimensions: "8.5\" W x 9.5\" H",
    description: "A little potli, a lot of festive magic! Handcrafted specifically for Navratri garba nights, weddings, and cultural celebrations. Features rich handmade thread tassels and drawstring closure.",
    highlights: [
      "Handcrafted embellished drawstring tassels (latkans)",
      "Generous capacity fits iPhone Pro Max, makeup & keys",
      "Exquisite conversation-starter at weddings and festivals",
      "Limited batch artisan production"
    ]
  },
  {
    id: "prod-8",
    name: "Kuteer Crescent Hobo",
    collection: "crescent",
    tag: "Everyday Soul",
    price: 3199,
    originalPrice: 3800,
    image: "images/prod_kuteer.jpg",
    rating: 5.0,
    reviewsCount: 19,
    motif: "Rural Odisha Hearth & Folk Geometry",
    fabric: "Rustic Earthy Sambalpuri Cotton",
    origin: "Handcrafted by Village Weaving Clusters",
    dimensions: "12\" W x 8.5\" H x 3.5\" D",
    description: "Some stories don't need to be loud. The simplicity of Sambalpuri textiles speaks for itself. Kuteer Crescent brings the grounded beauty of Odisha villages into effortless everyday style.",
    highlights: [
      "Warm earthy terracotta and sand colorway",
      "Soft unstructured slouch that molds comfortably to your body",
      "Breathable, natural, and sustainable materials",
      "A timeless companion for denim, linen dresses & kurtas"
    ]
  },
  {
    id: "prod-9",
    name: "Blueberry Lattice Hobo",
    collection: "crescent",
    tag: "Classic Indigo",
    price: 3499,
    originalPrice: 4200,
    image: "images/prod_blueberry.jpg",
    rating: 4.8,
    reviewsCount: 22,
    motif: "Temple Wheel & Coastal Indigo Weave",
    fabric: "Hand-dyed Sambalpuri Ikat Cotton",
    origin: "Bargarh Weaving Guild, Odisha",
    dimensions: "12\" W x 8.5\" H x 3.5\" D",
    description: "Serene as clear coastal skies over Odisha, the Blueberry Lattice merges crisp geometry with deep royal indigo hues. Reflecting sacred temple motifs with modern clean lines.",
    highlights: [
      "Royal indigo blue and ivory crisp contrast",
      "Precision tie-and-dye bandha patterning",
      "Durable double-stitched stress points",
      "Perfect day-to-night versatility"
    ]
  }
];

const ARTISAN_STORIES = {
  region: "Bargarh, Western Odisha",
  craft: "Bandha Kala (Double Ikat Weaving)",
  heritageYears: "800+",
  ethos: "Every SambalKe bag is woven on traditional wooden pit looms. The yarns are tie-dyed thread-by-thread prior to weaving, producing precision motifs that never fade or bleed.",
  weaverImpact: "100% fair wages directly to artisan families, preserving intangible cultural heritage while making handloom relevant for the contemporary global lifestyle."
};
