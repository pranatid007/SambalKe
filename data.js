// SambalKe Official Data - Extracted & Curated from @sambal.ke
const BRAND_DATA = {
  name: "SambalKe",
  tagline: "Sambalpuri, Reimagined.",
  bio: "Modern handbags • Handmade with love • Rooted in Odisha | Made for the modern you",
  handle: "@sambal.ke",
  instagramUrl: "https://www.instagram.com/sambal.ke/",
  whatsappNumber: "919876543210", // Default placeholder for direct contact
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

const PRODUCTS_DATA = [
  {
    id: "prod-1",
    name: "Red Velvet Lattice",
    collection: "crescent",
    tag: "Signature Drop",
    price: 3499,
    originalPrice: 4200,
    image: "images/prod_red_velvet.jpg",
    rating: 4.9,
    reviewsCount: 38,
    motif: "Passapalli Checkered Weave",
    fabric: "Textured Sambalpuri Cotton-Silk",
    origin: "Handwoven in Bargarh, Odisha",
    dimensions: "12\" W x 8.5\" H x 3.5\" D",
    description: "Rich, decadent, and deeply traditional, the Red Velvet Lattice captures the classic warmth of heritage handlooms. Intricate checkered Passapalli motifs echo the symmetry of ancient temple floors in deep crimson and cream weave.",
    highlights: [
      "Authentic Passapalli hand-tied Bandha weave",
      "Ergonomic crescent hobo silhouette for all-day comfort",
      "Reinforced vegan leather strap & antique brass zip",
      "Spacious interior with dedicated phone & slip pocket"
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
