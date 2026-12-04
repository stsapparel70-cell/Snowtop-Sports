// Data extracted directly from Stitch project 10581063987308488192 with reliable CDN sports imagery

export const IMAGES = {
  heroFootball: '/images/jersey_7v7_front.jpg',
  heroBasketball: '/images/jersey_basketball_front.png',
  heroSoccer: '/images/jersey_soccer_front.png',
  heroCompression: '/images/jersey_compression_front.png',
  heroBaseball: 'https://images.unsplash.com/photo-1508344928928-7165b67de128?auto=format&fit=crop&w=800&q=80',
  dealBanner: '/images/stitch_factory_jersey.jpg',
  sublimationReel: '/images/stitch_factory_jersey.jpg',
  stitchingReel: '/images/jersey_compression_back.png',
  athleteReel: '/images/jersey_7v7_front.jpg',
  jerseyCloseup: '/images/jersey_7v7_back.jpg',
  footballKit: '/images/jersey_7v7_back.jpg',
  basketballKit: '/images/jersey_basketball_back.png',
  soccerMatch: '/images/jersey_soccer_back.png',
  runningTrack: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80'
};

export const CATEGORY_TREE = [
  {
    id: 'cat-7v7',
    name: '7v7 Football',
    caption: '7v7 Compression & Team Kits',
    image: IMAGES.heroFootball,
    subcategories: [
      '7v7 Compression Tops',
      '7v7 Pocketless Shorts',
      'Padded Battle Shirts',
      'Arm & Leg Sleeves',
      'Soft Shell Headgear',
      'Quarterback Wrist Coaches'
    ]
  },
  {
    id: 'cat-basketball',
    name: 'Basketball',
    caption: 'Hardwood & Court Uniforms',
    image: IMAGES.heroBasketball,
    subcategories: [
      'Sublimated Game Jerseys',
      'Game Shorts (7" & 9" Inseam)',
      'Reversible Practice Sets',
      'Shooter Shirts & Warmups',
      'Compression Tights & Tops',
      'Custom Travel Hoodies'
    ]
  },
  {
    id: 'cat-soccer',
    name: 'Soccer',
    caption: 'Club & Academy Match Kits',
    image: IMAGES.heroSoccer,
    subcategories: [
      'Match Day Jerseys',
      'Match Shorts',
      'Goalkeeper Kits (Padded)',
      'Quarter-Zip Training Tops',
      'Sublimated Soccer Socks',
      'Club Tracksuits'
    ]
  },
  {
    id: 'cat-baseball',
    name: 'Baseball & Softball',
    caption: 'Full-Button & 2-Button Jerseys',
    image: IMAGES.heroBaseball,
    subcategories: [
      'Full Button Sublimated Jerseys',
      'Two-Button Pullovers',
      'V-Neck BP Jerseys',
      'Fastpitch Softball Sets',
      'Custom Sliding Shorts',
      'Team Dugout Jackets'
    ]
  },
  {
    id: 'cat-compression',
    name: 'Compression Gear',
    caption: 'Moisture-Wicking Base Layers',
    image: IMAGES.heroCompression,
    subcategories: [
      'Short Sleeve Compression',
      'Long Sleeve Cold-Gear',
      'Compression Girdles',
      'Full Length Tights',
      'Padded Rib Protectors',
      'Compression Calf Sleeves'
    ]
  },
  {
    id: 'cat-outerwear',
    name: 'Team Outerwear',
    caption: 'Sideline & Travel Apparel',
    image: IMAGES.runningTrack,
    subcategories: [
      'Sublimated Tech Hoodies',
      'Full-Zip Windbreakers',
      'Sideline Coach Polos',
      'Fleece Warmup Pants',
      'Travel Duffle Bags',
      'Sublimated Beanies'
    ]
  },
  {
    id: 'cat-track',
    name: 'Track & Field',
    caption: 'Speedsuits & Event Singlets',
    image: IMAGES.runningTrack,
    subcategories: [
      'Sprint Singlets',
      'Speedsuits & Unitards',
      'Distance Running Tops',
      'Split Running Shorts',
      'Field Event Warmups',
      'Relay Baton Sleeves'
    ]
  }
];

export const RASHGUARD_KITS = [
  {
    id: 0,
    pillLabel: 'Cobalt Rush',
    swatchBg: '#2563EB',
    title: 'Cobalt Rush 7v7 Rashguard & Shorts',
    desc: 'Electric blue & obsidian 7v7 football compression rashguard engineered for explosive route-running and flag-pull agility.',
    fabric: '260 GSM 4-Way Compression',
    color: 'Electric Blue / Obsidian',
    image: '/images/pro_mannequin_cobalt.png',
    alt: 'Full-body 3D athletic mannequin wearing Cobalt Rush 7v7 football rashguard and matching shorts'
  },
  {
    id: 1,
    pillLabel: 'Apex Crimson',
    swatchBg: '#E50914',
    title: 'Apex Crimson 7v7 Rashguard & Shorts',
    desc: 'Full-compression 260 GSM 4-way stretch 7v7 football rashguard paired with reinforced matching turf & flag shorts.',
    fabric: '260 GSM 4-Way Compression',
    color: 'Crimson / Carbon Black',
    image: '/images/pro_mannequin_crimson.png',
    alt: 'Full-body 3D athletic mannequin wearing Apex Crimson 7v7 football rashguard and matching shorts'
  },
  {
    id: 2,
    pillLabel: 'Vortex Pro',
    swatchBg: '#FFFFFF',
    title: 'Vortex Pro 7v7 Rashguard & Shorts',
    desc: 'Arctic white, gunmetal, and athletic red sublimated 7v7 football rashguard set with anti-slip silicone waistband shorts.',
    fabric: '245 GSM Pro Interlock',
    color: 'Arctic White / Red',
    image: '/images/pro_mannequin_vortex.png',
    alt: 'Full-body 3D athletic mannequin wearing Vortex Pro 7v7 football rashguard and matching shorts'
  }
];

export const HERO_JERSEYS = [
  {
    name: '7v7 Football Jersey',
    tag: 'Compression Fit',
    frontImg: '/images/jersey_7v7_front.jpg',
    backImg: '/images/jersey_7v7_back.jpg'
  },
  {
    name: 'Pro Basketball Uniform',
    tag: 'Reversible Mesh',
    frontImg: '/images/jersey_basketball_front.png',
    backImg: '/images/jersey_basketball_back.png'
  },
  {
    name: 'Elite Soccer Kit',
    tag: 'Moisture-Wicking',
    frontImg: '/images/jersey_soccer_front.png',
    backImg: '/images/jersey_soccer_back.png'
  },
  {
    name: 'Thermal Compression',
    tag: '4-Way Stretch',
    frontImg: '/images/jersey_compression_front.png',
    backImg: '/images/jersey_compression_back.png'
  }
];

export const PRODUCTS = [
  {
    id: 1,
    name: 'Apex 7v7 Jersey',
    category: '7v7 Football · Jerseys',
    badge: 'Best Seller',
    image: '/images/jersey_7v7_front.jpg',
    price: 38.00,
    action: 'Customize in 3D'
  },
  {
    id: 2,
    name: 'CourtStrike Uniform',
    category: 'Basketball · Full Sets',
    badge: 'New Arrival',
    image: '/images/jersey_basketball_front.png',
    price: 48.00,
    action: 'Customize in 3D'
  },
  {
    id: 3,
    name: 'Velocity Soccer Kit',
    category: 'Soccer · Full Uniforms',
    badge: 'Best Seller',
    image: '/images/jersey_soccer_front.png',
    price: 44.00,
    action: 'Customize in 3D'
  },
  {
    id: 4,
    name: 'ThermalLock Top',
    category: 'Compression · Tops',
    badge: 'Pro Grade',
    image: '/images/jersey_compression_front.png',
    price: 32.00,
    action: 'Customize in 3D'
  },
  {
    id: 5,
    name: 'Diamond Full-Button Jersey',
    category: 'Baseball · Full Button',
    badge: 'New Drop',
    image: '/images/prod_baseball_jersey.jpg',
    price: 42.00,
    action: 'Customize in 3D'
  },
  {
    id: 6,
    name: 'Cobalt Rush 7v7 Kit',
    category: '7v7 Football · Arena Kits',
    badge: 'Pro Series',
    image: '/images/prod_kit_cobalt.jpg',
    price: 62.00,
    action: 'Customize in 3D'
  },
  {
    id: 7,
    name: 'Strike Reversible Kit',
    category: 'Basketball · Pro Mesh',
    badge: 'Popular',
    image: '/images/jersey_basketball_back.png',
    price: 52.00,
    action: 'Customize in 3D'
  },
  {
    id: 8,
    name: 'Grand Slam Collar Top',
    category: 'Baseball · Tackle Twill',
    badge: 'Team Favorite',
    image: '/images/prod_baseball_collar.jpg',
    price: 45.00,
    action: 'Customize in 3D'
  },
  {
    id: 9,
    name: 'Glacier Sash Match Top',
    category: 'Soccer · Elite Sash',
    badge: 'Match Ready',
    image: '/images/prod_soccer_cyan.jpg',
    price: 41.00,
    action: 'Customize in 3D'
  },
  {
    id: 10,
    name: 'Apex Pro Back Kit',
    category: '7v7 Football · Roster Sets',
    badge: 'Team Bundle',
    image: '/images/jersey_7v7_back.jpg',
    price: 54.00,
    action: 'Customize in 3D'
  },
  {
    id: 11,
    name: 'Gold Crest Hoop Uniform',
    category: 'Basketball · Championship',
    badge: 'Limited',
    image: '/images/prod_bball_gold.jpg',
    price: 50.00,
    action: 'Customize in 3D'
  },
  {
    id: 12,
    name: 'Dugout Crimson Raglan',
    category: 'Baseball · Classic Script',
    badge: 'Best Seller',
    image: '/images/prod_baseball_raglan.jpg',
    price: 46.00,
    action: 'Customize in 3D'
  },
  {
    id: 13,
    name: 'Cobalt Blitz 7v7 Jersey',
    category: '7v7 Football · Speed Cut',
    badge: 'Pro Grade',
    image: '/images/prod_7v7_cobalt.jpg',
    price: 39.00,
    action: 'Customize in 3D'
  },
  {
    id: 14,
    name: 'Venom Flatlock Guard',
    category: 'Compression · Base Layer',
    badge: '4-Way Stretch',
    image: '/images/prod_comp_emerald.jpg',
    price: 34.00,
    action: 'Customize in 3D'
  },
  {
    id: 15,
    name: 'Apex Crimson Arena Kit',
    category: '7v7 Football · Full Set',
    badge: 'Arena Flagship',
    image: '/images/prod_kit_crimson.jpg',
    price: 64.00,
    action: 'Customize in 3D'
  },
  {
    id: 16,
    name: 'Elite #10 Away Soccer',
    category: 'Soccer · Club Roster',
    badge: 'Club Pick',
    image: '/images/jersey_soccer_back.png',
    price: 44.00,
    action: 'Customize in 3D'
  },
  {
    id: 17,
    name: 'Sapphire Script Baseball',
    category: 'Baseball · Royal Cut',
    badge: 'Custom Stitch',
    image: '/images/prod_baseball_royal.jpg',
    price: 44.00,
    action: 'Customize in 3D'
  },
  {
    id: 18,
    name: 'Vortex Arctic 7v7 Kit',
    category: '7v7 Football · Turf Series',
    badge: 'New Drop',
    image: '/images/prod_kit_vortex.jpg',
    price: 64.00,
    action: 'Customize in 3D'
  },
  {
    id: 19,
    name: 'Volt Raglan Diamond Top',
    category: 'Baseball & Softball',
    badge: 'Sublimated',
    image: '/images/prod_baseball_raglan_volt.jpg',
    price: 46.00,
    action: 'Customize in 3D'
  },
  {
    id: 20,
    name: 'Stealth Flatlock Back',
    category: 'Compression · Pro Recovery',
    badge: 'Zero Peel',
    image: '/images/jersey_compression_back.png',
    price: 36.00,
    action: 'Customize in 3D'
  }
];

export const CATALOG_PRODUCTS = [
  {
    id: 1,
    name: 'Apex 7v7 Jersey',
    mainCat: '7v7-football',
    category: '7v7 Football',
    subCat: '7v7 Jerseys',
    type: 'Jersey',
    sleeve: 'Short Sleeve',
    fit: 'Compression Fit',
    fabric: '4-Way Stretch',
    color: 'Black/Red',
    price: 38,
    priceLabel: '$38.00 / unit',
    badge: 'Best Seller',
    newest: 9,
    avail: 'Ready to Customize',
    image: IMAGES.heroFootball,
    action: 'Customize in 3D'
  },
  {
    id: 2,
    name: 'Blitz Sleeveless Jersey',
    mainCat: '7v7-football',
    category: '7v7 Football',
    subCat: '7v7 Jerseys',
    type: 'Sleeveless',
    sleeve: 'Sleeveless',
    fit: 'Pro Fit',
    fabric: 'Micro Mesh',
    color: 'Red/White',
    price: 34,
    priceLabel: '$34.00 / unit',
    badge: 'Popular',
    newest: 7,
    avail: 'Ready to Customize',
    image: IMAGES.footballKit,
    action: 'Customize in 3D'
  },
  {
    id: 3,
    name: 'Route 7v7 Pro Shorts',
    mainCat: '7v7-football',
    category: '7v7 Football',
    subCat: '7v7 Shorts',
    type: 'Shorts',
    sleeve: 'N/A',
    fit: 'Pro Fit',
    fabric: '4-Way Stretch',
    color: 'Black/Red',
    price: 28,
    priceLabel: '$28.00 / unit',
    badge: 'Essentials',
    newest: 8,
    avail: 'Ready to Customize',
    image: IMAGES.heroCompression,
    action: 'Customize in 3D'
  },
  {
    id: 4,
    name: 'Turf King 7v7 Full Set',
    mainCat: '7v7-football',
    category: '7v7 Football',
    subCat: 'Full Sets',
    type: 'Set',
    sleeve: 'Short Sleeve',
    fit: 'Compression Fit',
    fabric: '4-Way Stretch',
    color: 'Carbon/Crimson',
    price: 58,
    priceLabel: '$58.00 / unit',
    badge: 'Team Bundle',
    newest: 10,
    avail: 'Ready to Customize',
    image: IMAGES.dealBanner,
    action: 'Customize in 3D'
  },
  {
    id: 5,
    name: 'CourtStrike Basketball Jersey',
    mainCat: 'basketball',
    category: 'Basketball',
    subCat: 'Jerseys',
    type: 'Jersey',
    sleeve: 'Sleeveless',
    fit: 'Loose / Pro',
    fabric: 'Poly Mesh',
    color: 'Black/Red',
    price: 36,
    priceLabel: '$36.00 / unit',
    badge: 'Best Seller',
    newest: 6,
    avail: 'Ready to Customize',
    image: IMAGES.heroBasketball,
    action: 'Customize in 3D'
  },
  {
    id: 6,
    name: 'Hardwood Reversible Set',
    mainCat: 'basketball',
    category: 'Basketball',
    subCat: 'Reversible Sets',
    type: 'Set',
    sleeve: 'Sleeveless',
    fit: 'Loose / Pro',
    fabric: 'Double Mesh',
    color: 'Red/Black Reversible',
    price: 52,
    priceLabel: '$52.00 / unit',
    newest: 5,
    avail: 'Ready to Customize',
    image: IMAGES.basketballKit,
    action: 'Customize in 3D'
  },
  {
    id: 7,
    name: 'Velocity Pro Soccer Jersey',
    mainCat: 'soccer',
    category: 'Soccer',
    subCat: 'Match Jerseys',
    type: 'Jersey',
    sleeve: 'Short Sleeve',
    fit: 'Athletic Slim',
    fabric: 'Dry-Knit Mesh',
    color: 'White/Red',
    price: 34,
    priceLabel: '$34.00 / unit',
    badge: 'Best Seller',
    newest: 8,
    avail: 'Ready to Customize',
    image: IMAGES.heroSoccer,
    action: 'Customize in 3D'
  },
  {
    id: 8,
    name: 'Pitch Master Soccer Kit',
    mainCat: 'soccer',
    category: 'Soccer',
    subCat: 'Full Kits',
    type: 'Set',
    sleeve: 'Short Sleeve',
    fit: 'Athletic Slim',
    fabric: 'Dry-Knit Mesh',
    color: 'Crimson/Navy',
    price: 48,
    priceLabel: '$48.00 / unit',
    badge: 'Team Value',
    newest: 7,
    avail: 'Ready to Customize',
    image: IMAGES.soccerMatch,
    action: 'Customize in 3D'
  },
  {
    id: 9,
    name: 'Grand Slam Baseball Jersey',
    mainCat: 'baseball',
    category: 'Baseball & Softball',
    subCat: 'Full Button',
    type: 'Jersey',
    sleeve: 'Short Sleeve',
    fit: 'Classic Athletic',
    fabric: 'Pro Poly-Warp',
    color: 'Grey/Red Pinstripe',
    price: 42,
    priceLabel: '$42.00 / unit',
    badge: 'Tackle-Twill Sub',
    newest: 4,
    avail: 'Ready to Customize',
    image: IMAGES.heroBaseball,
    action: 'Customize in 3D'
  },
  {
    id: 10,
    name: 'ThermalLock Compression Top',
    mainCat: 'compression',
    category: 'Compression Gear',
    subCat: 'Tops',
    type: 'Tops',
    sleeve: 'Long Sleeve',
    fit: 'Tight Compression',
    fabric: 'Spandex Blend 4-Way',
    color: 'Solid Black',
    price: 32,
    priceLabel: '$32.00 / unit',
    badge: 'Pro Grade',
    newest: 8,
    avail: 'Ready to Customize',
    image: IMAGES.heroCompression,
    action: 'Customize in 3D'
  },
  {
    id: 11,
    name: 'Pro Tight Compression Shorts',
    mainCat: 'compression',
    category: 'Compression Gear',
    subCat: 'Bottoms',
    type: 'Bottoms',
    sleeve: 'N/A',
    fit: 'Tight Compression',
    fabric: 'Spandex Blend 4-Way',
    color: 'Carbon Black',
    price: 24,
    priceLabel: '$24.00 / unit',
    badge: 'Essential',
    newest: 7,
    avail: 'Ready to Customize',
    image: IMAGES.runningTrack,
    action: 'Customize in 3D'
  },
  {
    id: 12,
    name: 'Padded 7v7 Impact Shirt',
    mainCat: '7v7-football',
    category: '7v7 Football',
    subCat: 'Padded Protection',
    type: 'Tops',
    sleeve: 'Sleeveless',
    fit: 'Compression Fit',
    fabric: 'EVA Foam + Spandex',
    color: 'Stealth Black',
    price: 46,
    priceLabel: '$46.00 / unit',
    badge: 'Impact Shield',
    newest: 9,
    avail: 'Ready to Customize',
    image: IMAGES.jerseyCloseup,
    action: 'Customize in 3D'
  },
  {
    id: 13,
    name: 'Podium Team Warmup Hoodie',
    mainCat: 'team-outerwear',
    category: 'Team Outerwear',
    subCat: 'Outerwear',
    type: 'Hoodie',
    sleeve: 'Long Sleeve',
    fit: 'Relaxed Athletic',
    fabric: 'Tech Fleece',
    color: 'Red/Black Heather',
    price: 49,
    priceLabel: '$49.00 / unit',
    badge: 'Sideline Gear',
    newest: 6,
    avail: 'Ready to Customize',
    image: IMAGES.athleteReel,
    action: 'Customize in 3D'
  },
  {
    id: 14,
    name: 'Dugout Pinstripe Set',
    mainCat: 'baseball',
    category: 'Baseball & Softball',
    subCat: 'Full Sets',
    type: 'Set',
    sleeve: 'Short Sleeve',
    fit: 'Classic Athletic',
    fabric: 'Pro Poly-Warp',
    color: 'White/Navy Pinstripe',
    price: 64,
    priceLabel: '$64.00 / unit',
    badge: 'Full Kit',
    newest: 8,
    avail: 'Ready to Customize',
    image: IMAGES.heroBaseball,
    action: 'Customize in 3D'
  }
];

export const FILTER_GROUPS = [
  {
    id: 'sleeve',
    label: 'Sleeve Length',
    options: ['Short Sleeve', 'Sleeveless', 'Long Sleeve']
  },
  {
    id: 'fit',
    label: 'Fit Style',
    options: ['Compression Fit', 'Pro Fit', 'Loose / Pro', 'Athletic Slim', 'Classic Athletic', 'Relaxed Athletic', 'Tight Compression']
  },
  {
    id: 'fabric',
    label: 'Fabric Type',
    options: ['4-Way Stretch', 'Micro Mesh', 'Poly Mesh', 'Double Mesh', 'Dry-Knit Mesh', 'Pro Poly-Warp', 'Spandex Blend 4-Way', 'EVA Foam + Spandex', 'Tech Fleece']
  }
];

export const GALLERY_ITEMS = [
  { title: 'Front View', image: IMAGES.heroFootball },
  { title: 'Back View', image: IMAGES.footballKit },
  { title: 'Angled View', image: IMAGES.dealBanner },
  { title: 'Fabric Closeup', image: IMAGES.jerseyCloseup }
];

export const FAQS = [
  {
    cat: 'ordering',
    q: 'What is the Minimum Order Quantity (MOQ) for custom teamwear?',
    a: 'Our standard factory-direct MOQ is 10 units per design for custom sublimated jerseys and team kits. You can mix sizes freely across XS–4XL within those 10 units.'
  },
  {
    cat: 'artwork',
    q: 'Are 3D uniform proofs free?',
    a: 'Yes! We provide complimentary 3D digital mockups for every team order. Our graphic artists clean up your vector logos, insert player nameplates, and position sponsor emblems before printing begins.'
  },
  {
    cat: 'shipping',
    q: 'What is the standard production turnaround time?',
    a: 'Standard production is 7–10 business days once your 3D digital proof and roster sheet are approved. We offer DHL/FedEx Express international air shipping door-to-door.'
  },
  {
    cat: 'ordering',
    q: 'Can we add individual player names and numbers?',
    a: 'Absolutely. Full roster customization (player last name, front and back jersey numbers, sleeve flags, and sponsor crests) is included at zero extra charge with dye sublimation.'
  },
  {
    cat: 'artwork',
    q: 'What file formats do you accept for team logos?',
    a: 'We prefer vector formats: AI, EPS, SVG, or high-resolution vector PDF. If you only have PNG or JPG files, our artwork team will vectorize and clean them up for free.'
  },
  {
    cat: 'shipping',
    q: 'Do you ship internationally?',
    a: 'Yes, we manufacture and ship directly worldwide, including the United States, Canada, United Kingdom, Australia, and European Union with door-to-door tracking.'
  }
];

export const FACTORY_STATS = [
  { value: '7–10 DAYS', label: 'Turnaround' },
  { value: 'FREE 3D', label: 'Uniform Proofs' },
  { value: '10+ KITS', label: 'Factory Direct' },
  { value: '100% MOISTURE WICKING', label: 'Performance Fabric' },
  { value: 'ZERO PEELING', label: 'Sublimated Ink' }
];

export const TRUST_BADGES = [
  { icon: 'verified', label: 'Custom Teamwear Manufacturer' },
  { icon: 'view_in_ar', label: 'Free 3D Proofs' },
  { icon: 'schedule', label: '7–10 Day Production' },
  { icon: 'fact_check', label: 'Strict Quality Control' },
  { icon: 'public', label: 'International Shipping' }
];

export const TESTIMONIALS = [
  {
    quote: "The colors came out unbelievably vibrant, and the 7-day turnaround saved our varsity season tournament. The 3D customizer preview matched the physical uniforms to perfection.",
    author: "Coach Marcus Vance",
    role: "Head Coach, Apex Select 7v7",
    sport: "7v7 Football",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
  },
  {
    quote: "We switched from another supplier and cut our costs by 35% going direct to Snowtop. Zero peeling after 20 washes, and the moisture-wicking compression fits like a second skin.",
    author: "Elena Rostova",
    role: "Athletic Director, Metro United SC",
    sport: "Soccer",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
  },
  {
    quote: "Snowtop handled our 80-piece reversible basketball jersey order with player names, numbers, and sponsor crests flawlessly. The vector artwork cleanup was done same day.",
    author: "Derrick Jenkins",
    role: "Program Manager, Eastside Hoops",
    sport: "Basketball",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
  }
];

export const EXPLORE_CATEGORIES = [
  {
    code: '01',
    division: 'NO-GI ESSENTIALS',
    name: 'BJJ Rashguards',
    desc: '260 GSM 4-way stretch compression',
    slug: 'bjj-rashguards',
    catalogCat: 'Compression Gear',
    image: '/images/prod_kit_crimson.jpg',
    cutout: false,
    cover: false
  },
  {
    code: '02',
    division: 'STRIKING & GRAPPLING',
    name: 'Grappling Shorts',
    desc: 'Velcro-free waistband & deep slits',
    slug: 'grappling-shorts',
    catalogCat: '7v7 Football',
    image: '/images/jersey_7v7_back.jpg',
    cutout: false,
    cover: false
  },
  {
    code: '03',
    division: 'SECOND-SKIN ARMOR',
    name: 'Compression Shirts',
    desc: 'Thermo-wicking flatlock construction',
    slug: 'compression-shirts',
    catalogCat: 'Compression Gear',
    image: '/images/jersey_compression_front.png',
    cutout: false,
    cover: false
  },
  {
    code: '04',
    division: 'MATCHED UNIFORMS',
    name: 'MMA Training Kits',
    desc: 'Coordinated rashguard & shorts sets',
    slug: 'mma-training-kits',
    catalogCat: '7v7 Football',
    image: '/images/jersey_7v7_front.jpg',
    cutout: false,
    cover: false
  },
  {
    code: '05',
    division: 'PRO CAPSULE',
    name: 'Crimson Pro Series',
    desc: 'Sublimated 3D sculpted fightwear',
    slug: 'crimson-pro-series',
    catalogCat: '7v7 Football',
    image: '/images/pro_mannequin_crimson.png',
    cutout: true,
    cover: false
  },
  {
    code: '06',
    division: 'LOWER BODY LOCK',
    name: 'Compression Spats',
    desc: 'Full-leg mat-burn protection',
    slug: 'compression-spats',
    catalogCat: 'Compression Gear',
    image: '/images/pro_mannequin_vortex.png',
    cutout: true,
    cover: false
  },
  {
    code: '07',
    division: 'IBJJF RANKED',
    name: 'Ranked No-Gi Gear',
    desc: 'Belt-colored competition rashguards',
    slug: 'ranked-nogi-gear',
    catalogCat: 'Compression Gear',
    image: '/images/pro_mannequin_cobalt.png',
    cutout: true,
    cover: false
  },
  {
    code: '08',
    division: 'COLD WEATHER',
    name: 'Thermal Compression',
    desc: 'Brushed-interior warm-up layers',
    slug: 'thermal-compression',
    catalogCat: 'Compression Gear',
    image: '/images/jersey_compression_back.png',
    cutout: false,
    cover: false
  }
];
