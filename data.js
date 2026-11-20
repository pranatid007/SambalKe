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
  // 15 LUXE TIER WEAVES (₹2,990)
  {
    "id": "luxe-chilika-migration",
    "name": "Chilika Migration",
    "tier": "luxe",
    "price": 2990,
    "originalPrice": 3590,
    "image": "images/products/luxe_chilika_migration.jpg",
    "swatch": "images/swatches/swatch_luxe_chilika_migration.jpg",
    "desc": "Migratory waterbird & geometric bandha motifs in deep indigo",
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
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
    "badge": "Luxe Edition"
  },

  // 6 PREMIUM TIER WEAVES (₹2,490)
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
  }
];

const PRODUCTS_DATA = [
  {
    id: "prod-crescent",
    name: "Signature Crescent Hobo - Chilika Migration",
    collection: "crescent",
    tag: "Luxe Bestseller",
    tier: "luxe",
    price: 2990,
    originalPrice: 3590,
    image: "images/products/luxe_chilika_migration.jpg",
    swatch: "images/swatches/swatch_luxe_chilika_migration.jpg",
    rating: 5.0,
    reviewsCount: 142,
    motif: "Chilika Migration Waterbird Weave",
    fabric: "Authentic Sambalpuri Bandha Ikat (Cotton-Silk)",
    origin: "Handwoven in Bargarh, Western Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Our iconic ergonomic crescent silhouette in deep indigo waterbird bandha weave. Features an ultra-comfortable shoulder drop, premium hardware, and smooth interior slip pockets.",
    swatches: PRINTS_DATA,
    highlights: [
      "Available in 21 authentic studio-shot Sambalpuri weaves",
      "Interactive Lululemon-style circular swatches on every card",
      "Signature curved ergonomic silhouette designed for daily carrying",
      "Reinforced leather strap, interior phone slip & brass zip"
    ]
  },
  {
    id: "prod-crimson-passapalli",
    name: "Signature Crescent Hobo - Crimson Passapalli",
    collection: "crescent",
    tag: "Artisan Bestseller",
    tier: "luxe",
    price: 2990,
    originalPrice: 3590,
    image: "images/products/luxe_crimson_passapalli.jpg",
    swatch: "images/swatches/swatch_luxe_crimson_passapalli.jpg",
    rating: 5.0,
    reviewsCount: 96,
    motif: "Royal Passapalli Chessboard",
    fabric: "Authentic Cotton-Silk Sambalpuri Ikat",
    origin: "Bargarh Weavers Guild, Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "The timeless royal chessboard motif of Western Odisha in rich crimson red and ivory. Woven with double-ikat precision that never bleeds or fades.",
    swatches: PRINTS_DATA,
    highlights: [
      "Ancient temple chessboard passapalli bandha",
      "Featherlight everyday comfort with structured curved base",
      "Gold-tone brass swivel hardware and zipper pull",
      "100% fair-wage weaver guild craftsmanship"
    ]
  },
  {
    id: "prod-blueberry-lattice",
    name: "Signature Crescent Hobo - Blueberry Lattice",
    collection: "crescent",
    tag: "Winter Sweet Edition",
    tier: "premium",
    price: 2490,
    originalPrice: 2990,
    image: "images/products/prem_blueberrylattice.jpg",
    swatch: "images/swatches/swatch_prem_blueberrylattice.jpg",
    rating: 4.9,
    reviewsCount: 58,
    motif: "Electric Blueberry Geometric Lattice",
    fabric: "Pure Organic Sambalpuri Cotton",
    origin: "Handcrafted in Western Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Vibrant royal blueberry blue with clean white geometric lattice ikat. A modern showstopper that pairs effortlessly with denim, linen dresses, or Indian formals.",
    swatches: PRINTS_DATA,
    highlights: [
      "Crisp contemporary geometric ikat grid",
      "Breathable, lightweight, durable handloom construction",
      "Water-resistant interior cotton lining",
      "Fair-wage verified artisan weaving"
    ]
  },
  {
    id: "prod-marigold-magic",
    name: "Signature Crescent Hobo - Marigold Magic",
    collection: "crescent",
    tag: "Festive Saffron",
    tier: "luxe",
    price: 2990,
    originalPrice: 3590,
    image: "images/products/luxe_marigold_magic.jpg",
    swatch: "images/swatches/swatch_luxe_marigold_magic.jpg",
    rating: 4.9,
    reviewsCount: 64,
    motif: "Festive Genda Phool (Marigold) Floral Ikat",
    fabric: "Pure Cotton-Silk Bandha",
    origin: "Bargarh, Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Warm golden saffron and festive marigold blooms woven in intricate floral bandha. Brings the celebratory warmth of Odisha festivals everywhere you go.",
    swatches: PRINTS_DATA,
    highlights: [
      "Vibrant turmeric saffron & ivory floral motifs",
      "Rich silk-blend sheen for celebrations & weddings",
      "Comfort shoulder strap drop of 9.5 inches",
      "Reinforced base seams for lasting durability"
    ]
  },
  {
    id: "prod-forest-fire",
    name: "Signature Crescent Hobo - Forest & Fire",
    collection: "crescent",
    tag: "Winter Sweet Edition",
    tier: "premium",
    price: 2490,
    originalPrice: 2990,
    image: "images/products/prem_forest_and_fire.jpg",
    swatch: "images/swatches/swatch_prem_forest_and_fire.jpg",
    rating: 4.9,
    reviewsCount: 37,
    motif: "Emerald Moss & Blazing Vermilion Ikat",
    fabric: "High-Count Handloom Cotton",
    origin: "Bargarh District, Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Dramatic contrast of earthy moss green and bold vermilion fire. Inspired by the dense sal forests of Similipal and tribal hearth lore.",
    swatches: PRINTS_DATA,
    highlights: [
      "Striking dual-tone organic dye palette",
      "Featherlight everyday hobo silhouette",
      "Smooth glide brass metallic zipper",
      "100% biodegradable sustainable cotton"
    ]
  },
  {
    id: "prod-neel-chakra",
    name: "Signature Crescent Hobo - Neel Chakra",
    collection: "crescent",
    tag: "Heritage Wheel",
    tier: "luxe",
    price: 2990,
    originalPrice: 3590,
    image: "images/products/luxe_neel_chakra.jpg",
    swatch: "images/swatches/swatch_luxe_neel_chakra.jpg",
    rating: 5.0,
    reviewsCount: 81,
    motif: "Konark Sun Temple Chariot Wheel",
    fabric: "Midnight Indigo Cotton-Silk Ikat",
    origin: "Handcrafted in Western Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Honoring the iconic 24-spoke architectural wheel of Konark Sun Temple. Precision hand-tied warp threads create sacred wheels on obsidian indigo.",
    swatches: PRINTS_DATA,
    highlights: [
      "Sacred Konark chariot wheel bandha motif",
      "Deep indigo textile with subtle natural lustre",
      "Polished gold-tone brass clasps and rivets",
      "Holds daily essentials with dedicated phone slip"
    ]
  },
  {
    id: "prod-licorice-zari",
    name: "Signature Crescent Hobo - Licorice Zari",
    collection: "crescent",
    tag: "Winter Sweet Edition",
    tier: "premium",
    price: 2490,
    originalPrice: 2990,
    image: "images/products/prem_licorice_zari.jpg",
    swatch: "images/swatches/swatch_prem_licorice_zari.jpg",
    rating: 4.8,
    reviewsCount: 45,
    motif: "Jet Black Bandha with Gold Zari Accents",
    fabric: "Organic Handloom Cotton with Metallic Zari",
    origin: "Western Odisha Artisan Guild",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Understated luxury at its finest. Rich midnight black handloom bandha punctuated by fine golden zari horizontal stripes and temple borders.",
    swatches: PRINTS_DATA,
    highlights: [
      "Subtle metallic gold zari thread accents",
      "Monochrome black base for effortless styling",
      "Padded leather shoulder strap",
      "Artisan-crafted in limited seasonal batches"
    ]
  },
  {
    id: "prod-fern-tara",
    name: "Signature Crescent Hobo - Fern Tara",
    collection: "crescent",
    tag: "Celestial Motif",
    tier: "luxe",
    price: 2990,
    originalPrice: 3590,
    image: "images/products/luxe_fern_tara.jpg",
    swatch: "images/swatches/swatch_luxe_fern_tara.jpg",
    rating: 5.0,
    reviewsCount: 52,
    motif: "Forest Fern Fronds & Star Lattice",
    fabric: "Premium Cotton-Silk Bandha",
    origin: "Bargarh, Western Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Botanical elegance inspired by forest canopies and twinkling stars over rural Odisha. Woven on traditional wooden pit looms with precision knotting.",
    swatches: PRINTS_DATA,
    highlights: [
      "Intricate celestial star (Tara) ikat patterning",
      "Rich olive and ivory botanical motifs",
      "Antique gold finish hardware",
      "Celebrated across customer reviews for comfort"
    ]
  },
  {
    id: "prod-red-velvet",
    name: "Signature Crescent Hobo - Red Velvet Lattice",
    collection: "crescent",
    tag: "Winter Sweet Edition",
    tier: "premium",
    price: 2490,
    originalPrice: 2990,
    image: "images/products/prem_red_velvet_lattice.jpg",
    swatch: "images/swatches/swatch_prem_red_velvet_lattice.jpg",
    rating: 4.9,
    reviewsCount: 68,
    motif: "Crimson Velvet Checkered Lattice",
    fabric: "100% Pure Handloom Cotton",
    origin: "Odisha Weaver Guilds",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Sweet, bold, and unapologetically vibrant. Deep crimson red with ivory checkboard lattices, creating an irresistible modern classic.",
    swatches: PRINTS_DATA,
    highlights: [
      "High-contrast crimson and bone white weave",
      "Structured curved bottom that stays upright",
      "Spacious main compartment with zip security",
      "Ethical, fair-trade handloom production"
    ]
  },
  {
    id: "prod-ocean-motif",
    name: "Signature Crescent Hobo - Ocean Motif",
    collection: "crescent",
    tag: "Coastal Wave",
    tier: "luxe",
    price: 2990,
    originalPrice: 3590,
    image: "images/products/luxe_ocean_motif.jpg",
    swatch: "images/swatches/swatch_luxe_ocean_motif.jpg",
    rating: 4.9,
    reviewsCount: 39,
    motif: "Bay of Bengal Coastal Wave Bandha",
    fabric: "Soft Lustre Cotton-Silk",
    origin: "Handcrafted in Western Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Rippling wave bands reflecting the tides of Puri and Gopalpur coastlines. Cool marine blues and subtle grey undertones woven seamlessly together.",
    swatches: PRINTS_DATA,
    highlights: [
      "Organic coastal wave ikat geometry",
      "Soothing marine blue color palette",
      "Sleek black shoulder drop with gold swivel clips",
      "A versatile companion for travel and work"
    ]
  },
  {
    id: "prod-strawberry-zari",
    name: "Signature Crescent Hobo - Strawberry Zari",
    collection: "crescent",
    tag: "Winter Sweet Edition",
    tier: "premium",
    price: 2490,
    originalPrice: 2990,
    image: "images/products/prem_strawberry_zari.jpg",
    swatch: "images/swatches/swatch_prem_strawberry_zari.jpg",
    rating: 4.8,
    reviewsCount: 41,
    motif: "Fuchsia Strawberry with Zari Highlights",
    fabric: "Festive Cotton Handloom with Metallic Zari",
    origin: "Bargarh Artisans, Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Joyful berry pink ikat woven with fine metallic zari borders. A youthful, chic handbag that adds a pop of color to any outfit.",
    swatches: PRINTS_DATA,
    highlights: [
      "Festive fuchsia strawberry pink base",
      "Gleaming metallic gold zari highlights",
      "Ergonomic curved body that fits under the arm",
      "Direct artisan trade supporting women weavers"
    ]
  },
  {
    id: "prod-galaxy",
    name: "Signature Crescent Hobo - Sambalpuri Galaxy",
    collection: "crescent",
    tag: "Luxe Night Sky",
    tier: "luxe",
    price: 2990,
    originalPrice: 3590,
    image: "images/products/luxe_sambalpuri_galaxy.jpg",
    swatch: "images/swatches/swatch_luxe_sambalpuri_galaxy.jpg",
    rating: 5.0,
    reviewsCount: 77,
    motif: "Night Sky Cosmic Galaxy Ikat",
    fabric: "Deep Obsidian Navy Silk-Cotton",
    origin: "Master Weavers of Bargarh, Odisha",
    dimensions: "12in W x 8.5in H x 3.5in D",
    description: "Like gazing up at a star-studded sky over rural Western Odisha. Midnight obsidian blue speckled with intricate hand-tied celestial ikat constellations.",
    swatches: PRINTS_DATA,
    highlights: [
      "Breathtaking celestial galaxy bandha weave",
      "Deep obsidian midnight palette with ivory stars",
      "Gold-tone luxury metal accents and zip closure",
      "Most favorited piece by community members"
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
