import { ensureSchema, pool, query } from '../config/db.js';
import { slugify } from '../utils/slug.js';

const CATEGORY_SEED = [
  {
    name: '7v7 Football',
    caption: '7v7 Compression & Team Kits',
    description: 'Non-padded 7v7 tournament compression tops, pocketless shorts, and battle shirts.',
    image: '/images/jersey_7v7_front.jpg',
    sort_order: 1,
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
    name: 'Basketball',
    caption: 'Hardwood & Court Uniforms',
    description: 'Championship sublimated basketball jerseys, reversible kits, and shooter shirts.',
    image: '/images/jersey_basketball_front.png',
    sort_order: 2,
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
    name: 'Soccer',
    caption: 'Club & Academy Match Kits',
    description: 'Featherweight match day jerseys, goalkeeper kits, and quarter-zip club training tops.',
    image: '/images/jersey_soccer_front.png',
    sort_order: 3,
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
    name: 'Baseball & Softball',
    caption: 'Full-Button & 2-Button Jerseys',
    description: 'Pro-warp diamond jerseys, raglan BP tops, fastpitch uniforms, and dugout jackets.',
    image: '/images/prod_baseball_jersey.jpg',
    sort_order: 4,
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
    name: 'Compression Gear',
    caption: 'Moisture-Wicking Base Layers',
    description: '260 GSM 4-way stretch compression rashguards, thermal long-sleeves, and spats.',
    image: '/images/jersey_compression_front.png',
    sort_order: 5,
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
    name: 'Team Outerwear',
    caption: 'Sideline & Travel Apparel',
    description: 'Sublimated tech fleece hoodies, full-zip sideline windbreakers, and travel kits.',
    image: '/images/stitch_factory_jersey.jpg',
    sort_order: 6,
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
    name: 'Track & Field',
    caption: 'Speedsuits & Event Singlets',
    description: 'Aero-mesh sprint singlets, relay uniforms, and split running shorts.',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
    sort_order: 7,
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

const HERO_SEED = [
  {
    name: '7v7 Football Jersey',
    tag: 'Compression Fit',
    front_img: '/images/jersey_7v7_front.jpg',
    back_img: '/images/jersey_7v7_back.jpg',
    sort_order: 1
  },
  {
    name: 'Pro Basketball Uniform',
    tag: 'Reversible Mesh',
    front_img: '/images/jersey_basketball_front.png',
    back_img: '/images/jersey_basketball_back.png',
    sort_order: 2
  },
  {
    name: 'Elite Soccer Kit',
    tag: 'Moisture-Wicking',
    front_img: '/images/jersey_soccer_front.png',
    back_img: '/images/jersey_soccer_back.png',
    sort_order: 3
  },
  {
    name: 'Thermal Compression',
    tag: '4-Way Stretch',
    front_img: '/images/jersey_compression_front.png',
    back_img: '/images/jersey_compression_back.png',
    sort_order: 4
  }
];

const RUNWAY_SEED = [
  {
    pill_label: 'Cobalt Rush',
    swatch_bg: '#2563EB',
    title: 'Cobalt Rush 7v7 Rashguard & Shorts',
    description: 'Electric blue & obsidian 7v7 football compression rashguard engineered for explosive route-running and flag-pull agility.',
    fabric: '260 GSM 4-Way Compression',
    color: 'Electric Blue / Obsidian',
    image: '/images/pro_mannequin_cobalt.png',
    alt_text: 'Full-body 3D athletic mannequin wearing Cobalt Rush 7v7 football rashguard and matching shorts',
    sort_order: 1
  },
  {
    pill_label: 'Apex Crimson',
    swatch_bg: '#E50914',
    title: 'Apex Crimson 7v7 Rashguard & Shorts',
    description: 'Full-compression 260 GSM 4-way stretch 7v7 football rashguard paired with reinforced matching turf & flag shorts.',
    fabric: '260 GSM 4-Way Compression',
    color: 'Crimson / Carbon Black',
    image: '/images/pro_mannequin_crimson.png',
    alt_text: 'Full-body 3D athletic mannequin wearing Apex Crimson 7v7 football rashguard and matching shorts',
    sort_order: 2
  },
  {
    pill_label: 'Vortex Pro',
    swatch_bg: '#FFFFFF',
    title: 'Vortex Pro 7v7 Rashguard & Shorts',
    description: 'Arctic white, gunmetal, and athletic red sublimated 7v7 football rashguard set with anti-slip silicone waistband shorts.',
    fabric: '245 GSM Pro Interlock',
    color: 'Arctic White / Red',
    image: '/images/pro_mannequin_vortex.png',
    alt_text: 'Full-body 3D athletic mannequin wearing Vortex Pro 7v7 football rashguard and matching shorts',
    sort_order: 3
  }
];

const EXPLORE_SEED = [
  { code: '01', division: 'NO-GI ESSENTIALS', name: 'BJJ Rashguards', description: '260 GSM 4-way stretch compression', catalog_cat: 'Compression Gear', image: '/images/prod_kit_crimson.jpg', cutout: false, cover: false, sort_order: 1 },
  { code: '02', division: 'STRIKING & GRAPPLING', name: 'Grappling Shorts', description: 'Velcro-free waistband & deep slits', catalog_cat: '7v7 Football', image: '/images/jersey_7v7_back.jpg', cutout: false, cover: false, sort_order: 2 },
  { code: '03', division: 'SECOND-SKIN ARMOR', name: 'Compression Shirts', description: 'Thermo-wicking flatlock construction', catalog_cat: 'Compression Gear', image: '/images/jersey_compression_front.png', cutout: false, cover: false, sort_order: 3 },
  { code: '04', division: 'MATCHED UNIFORMS', name: 'MMA Training Kits', description: 'Coordinated rashguard & shorts sets', catalog_cat: '7v7 Football', image: '/images/jersey_7v7_front.jpg', cutout: false, cover: false, sort_order: 4 },
  { code: '05', division: 'PRO CAPSULE', name: 'Crimson Pro Series', description: 'Sublimated 3D sculpted fightwear', catalog_cat: '7v7 Football', image: '/images/pro_mannequin_crimson.png', cutout: true, cover: false, sort_order: 5 },
  { code: '06', division: 'LOWER BODY LOCK', name: 'Compression Spats', description: 'Full-leg mat-burn protection', catalog_cat: 'Compression Gear', image: '/images/pro_mannequin_vortex.png', cutout: true, cover: false, sort_order: 6 },
  { code: '07', division: 'IBJJF RANKED', name: 'Ranked No-Gi Gear', description: 'Belt-colored competition rashguards', catalog_cat: 'Compression Gear', image: '/images/pro_mannequin_cobalt.png', cutout: true, cover: false, sort_order: 7 },
  { code: '08', division: 'COLD WEATHER', name: 'Thermal Compression', description: 'Brushed-interior warm-up layers', catalog_cat: 'Compression Gear', image: '/images/jersey_compression_back.png', cutout: false, cover: false, sort_order: 8 }
];

const PRODUCT_SEED = [
  { sku: 'ST-001', name: 'Apex 7v7 Jersey', category: '7v7 Football', subcategory: '7v7 Compression Tops', badge: 'Best Seller', price: 38, image: '/images/jersey_7v7_front.jpg', back_image: '/images/jersey_7v7_back.jpg', sleeve: 'Short Sleeve', fit: 'Compression Fit', fabric: '4-Way Stretch', color: 'Black/Red', show_in_carousel: true },
  { sku: 'ST-002', name: 'CourtStrike Basketball Jersey', category: 'Basketball', subcategory: 'Sublimated Game Jerseys', badge: 'New Arrival', price: 48, image: '/images/jersey_basketball_front.png', back_image: '/images/jersey_basketball_back.png', sleeve: 'Sleeveless', fit: 'Loose / Pro', fabric: 'Poly Mesh', color: 'Black/Red', show_in_carousel: true },
  { sku: 'ST-003', name: 'Velocity Soccer Kit', category: 'Soccer', subcategory: 'Match Day Jerseys', badge: 'Best Seller', price: 44, image: '/images/jersey_soccer_front.png', back_image: '/images/jersey_soccer_back.png', sleeve: 'Short Sleeve', fit: 'Athletic Slim', fabric: 'Dry-Knit Mesh', color: 'White/Red', show_in_carousel: true },
  { sku: 'ST-004', name: 'ThermalLock Compression Top', category: 'Compression Gear', subcategory: 'Long Sleeve Cold-Gear', badge: 'Pro Grade', price: 32, image: '/images/jersey_compression_front.png', back_image: '/images/jersey_compression_back.png', sleeve: 'Long Sleeve', fit: 'Tight Compression', fabric: 'Spandex Blend 4-Way', color: 'Solid Black', show_in_carousel: true },
  { sku: 'ST-005', name: 'Diamond Full-Button Jersey', category: 'Baseball & Softball', subcategory: 'Full Button Sublimated Jerseys', badge: 'New Drop', price: 42, image: '/images/prod_baseball_jersey.jpg', back_image: '/images/prod_baseball_jersey.jpg', sleeve: 'Short Sleeve', fit: 'Classic Athletic', fabric: 'Pro Poly-Warp', color: 'White/Crimson', show_in_carousel: true },
  { sku: 'ST-006', name: 'Cobalt Rush 7v7 Kit', category: '7v7 Football', subcategory: '7v7 Compression Tops', badge: 'Pro Series', price: 62, image: '/images/prod_kit_cobalt.jpg', back_image: '/images/prod_kit_crimson.jpg', sleeve: 'Short Sleeve', fit: 'Compression Fit', fabric: '4-Way Stretch', color: 'Cobalt/Black', show_in_carousel: true },
  { sku: 'ST-007', name: 'Strike Reversible Kit', category: 'Basketball', subcategory: 'Reversible Practice Sets', badge: 'Popular', price: 52, image: '/images/jersey_basketball_back.png', back_image: '/images/jersey_basketball_front.png', sleeve: 'Sleeveless', fit: 'Loose / Pro', fabric: 'Double Mesh', color: 'Red/Black Reversible', show_in_carousel: true },
  { sku: 'ST-008', name: 'Grand Slam Collar Top', category: 'Baseball & Softball', subcategory: 'Two-Button Pullovers', badge: 'Team Favorite', price: 45, image: '/images/prod_baseball_collar.jpg', back_image: '/images/prod_baseball_collar.jpg', sleeve: 'Short Sleeve', fit: 'Classic Athletic', fabric: 'Pro Poly-Warp', color: 'Crimson/White', show_in_carousel: true },
  { sku: 'ST-009', name: 'Glacier Sash Match Top', category: 'Soccer', subcategory: 'Match Day Jerseys', badge: 'Match Ready', price: 41, image: '/images/prod_soccer_cyan.jpg', back_image: '/images/prod_soccer_cobalt_back.jpg', sleeve: 'Short Sleeve', fit: 'Athletic Slim', fabric: 'Dry-Knit Mesh', color: 'Cyan/Navy', show_in_carousel: true },
  { sku: 'ST-010', name: 'Apex Pro Back Kit', category: '7v7 Football', subcategory: '7v7 Compression Tops', badge: 'Team Bundle', price: 54, image: '/images/jersey_7v7_back.jpg', back_image: '/images/jersey_7v7_front.jpg', sleeve: 'Short Sleeve', fit: 'Compression Fit', fabric: '4-Way Stretch', color: 'Carbon/Crimson', show_in_carousel: true },
  { sku: 'ST-011', name: 'Gold Crest Hoop Uniform', category: 'Basketball', subcategory: 'Sublimated Game Jerseys', badge: 'Limited', price: 50, image: '/images/prod_bball_gold.jpg', back_image: '/images/prod_bball_crimson_back.jpg', sleeve: 'Sleeveless', fit: 'Loose / Pro', fabric: 'Poly Mesh', color: 'Black/Gold', show_in_carousel: true },
  { sku: 'ST-012', name: 'Dugout Crimson Raglan', category: 'Baseball & Softball', subcategory: 'V-Neck BP Jerseys', badge: 'Best Seller', price: 46, image: '/images/prod_baseball_raglan.jpg', back_image: '/images/prod_baseball_raglan.jpg', sleeve: 'Short Sleeve', fit: 'Classic Athletic', fabric: 'Pro Poly-Warp', color: 'White/Crimson', show_in_carousel: true },
  { sku: 'ST-013', name: 'Cobalt Blitz 7v7 Jersey', category: '7v7 Football', subcategory: '7v7 Compression Tops', badge: 'Pro Grade', price: 39, image: '/images/prod_7v7_cobalt.jpg', back_image: '/images/prod_7v7_gold_back.jpg', sleeve: 'Short Sleeve', fit: 'Compression Fit', fabric: '4-Way Stretch', color: 'Cobalt/Black', show_in_carousel: true },
  { sku: 'ST-014', name: 'Venom Flatlock Guard', category: 'Compression Gear', subcategory: 'Short Sleeve Compression', badge: '4-Way Stretch', price: 34, image: '/images/prod_comp_emerald.jpg', back_image: '/images/prod_comp_cobalt_back.jpg', sleeve: 'Short Sleeve', fit: 'Tight Compression', fabric: 'Spandex Blend 4-Way', color: 'Emerald/Black', show_in_carousel: true },
  { sku: 'ST-015', name: 'Apex Crimson Arena Kit', category: '7v7 Football', subcategory: '7v7 Compression Tops', badge: 'Arena Flagship', price: 64, image: '/images/prod_kit_crimson.jpg', back_image: '/images/jersey_7v7_back.jpg', sleeve: 'Short Sleeve', fit: 'Compression Fit', fabric: '4-Way Stretch', color: 'Crimson/Carbon', show_in_carousel: true },
  { sku: 'ST-016', name: 'Elite #10 Away Soccer', category: 'Soccer', subcategory: 'Match Day Jerseys', badge: 'Club Pick', price: 44, image: '/images/jersey_soccer_back.png', back_image: '/images/jersey_soccer_front.png', sleeve: 'Short Sleeve', fit: 'Athletic Slim', fabric: 'Dry-Knit Mesh', color: 'Crimson/Navy', show_in_carousel: true },
  { sku: 'ST-017', name: 'Sapphire Script Baseball', category: 'Baseball & Softball', subcategory: 'Full Button Sublimated Jerseys', badge: 'Custom Stitch', price: 44, image: '/images/prod_baseball_royal.jpg', back_image: '/images/prod_baseball_royal.jpg', sleeve: 'Short Sleeve', fit: 'Classic Athletic', fabric: 'Pro Poly-Warp', color: 'Royal/White', show_in_carousel: true },
  { sku: 'ST-018', name: 'Vortex Arctic 7v7 Kit', category: '7v7 Football', subcategory: '7v7 Compression Tops', badge: 'New Drop', price: 64, image: '/images/prod_kit_vortex.jpg', back_image: '/images/jersey_7v7_back.jpg', sleeve: 'Short Sleeve', fit: 'Compression Fit', fabric: '4-Way Stretch', color: 'Arctic White/Red', show_in_carousel: true },
  { sku: 'ST-019', name: 'Volt Raglan Diamond Top', category: 'Baseball & Softball', subcategory: 'V-Neck BP Jerseys', badge: 'Sublimated', price: 46, image: '/images/prod_baseball_raglan_volt.jpg', back_image: '/images/prod_baseball_raglan_volt.jpg', sleeve: 'Short Sleeve', fit: 'Classic Athletic', fabric: 'Pro Poly-Warp', color: 'Black/Volt', show_in_carousel: true },
  { sku: 'ST-020', name: 'Stealth Flatlock Back', category: 'Compression Gear', subcategory: 'Long Sleeve Cold-Gear', badge: 'Zero Peel', price: 36, image: '/images/jersey_compression_back.png', back_image: '/images/jersey_compression_front.png', sleeve: 'Long Sleeve', fit: 'Tight Compression', fabric: 'Spandex Blend 4-Way', color: 'Carbon Black', show_in_carousel: true },
  { sku: 'ST-021', name: 'Route 7v7 Pro Shorts', category: '7v7 Football', subcategory: '7v7 Pocketless Shorts', badge: 'Essentials', price: 28, image: '/images/prod_7v7_gold_back.jpg', back_image: '/images/jersey_7v7_back.jpg', sleeve: 'N/A', fit: 'Pro Fit', fabric: '4-Way Stretch', color: 'Black/Gold', show_in_carousel: false },
  { sku: 'ST-022', name: 'Padded 7v7 Impact Shirt', category: '7v7 Football', subcategory: 'Padded Battle Shirts', badge: 'Impact Shield', price: 46, image: '/images/prod_comp_cobalt_back.jpg', back_image: '/images/jersey_compression_back.png', sleeve: 'Sleeveless', fit: 'Compression Fit', fabric: 'EVA Foam + Spandex', color: 'Stealth Black', show_in_carousel: false },
  { sku: 'ST-023', name: 'Podium Team Warmup Hoodie', category: 'Team Outerwear', subcategory: 'Sublimated Tech Hoodies', badge: 'Sideline Gear', price: 49, image: '/images/stitch_factory_jersey.jpg', back_image: '/images/stitch_factory_jersey.jpg', sleeve: 'Long Sleeve', fit: 'Relaxed Athletic', fabric: 'Tech Fleece', color: 'Red/Black Heather', show_in_carousel: false }
];

const TESTIMONIAL_SEED = [
  {
    author: 'Coach Marcus Vance',
    role: 'Head Coach, Apex Select 7v7',
    sport: '7v7 Football',
    quote: 'The colors came out unbelievably vibrant, and the 7-day turnaround saved our varsity season tournament. The 3D customizer preview matched the physical uniforms to perfection.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    sort_order: 1
  },
  {
    author: 'Elena Rostova',
    role: 'Athletic Director, Metro United SC',
    sport: 'Soccer',
    quote: 'We switched from another supplier and cut our costs by 35% going direct to Snowtop. Zero peeling after 20 washes, and the moisture-wicking compression fits like a second skin.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    sort_order: 2
  },
  {
    author: 'Derrick Jenkins',
    role: 'Program Manager, Eastside Hoops',
    sport: 'Basketball',
    quote: 'Snowtop handled our 80-piece reversible basketball jersey order with player names, numbers, and sponsor crests flawlessly. The vector artwork cleanup was done same day.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    sort_order: 3
  }
];

const FAQ_SEED = [
  {
    category: 'ordering',
    question: 'What is the Minimum Order Quantity (MOQ) for custom teamwear?',
    answer: 'Our standard factory-direct MOQ is 10 units per design for custom sublimated jerseys and team kits. You can mix sizes freely across XS-4XL within those 10 units.',
    sort_order: 1
  },
  {
    category: 'artwork',
    question: 'Are 3D uniform proofs free?',
    answer: 'Yes! We provide complimentary 3D digital mockups for every team order. Our graphic artists clean up your vector logos, insert player nameplates, and position sponsor emblems before printing begins.',
    sort_order: 2
  },
  {
    category: 'shipping',
    question: 'What is the standard production turnaround time?',
    answer: 'Standard production is 7-10 business days once your 3D digital proof and roster sheet are approved. We offer DHL/FedEx Express international air shipping door-to-door.',
    sort_order: 3
  },
  {
    category: 'ordering',
    question: 'Can we add individual player names and numbers?',
    answer: 'Absolutely. Full roster customization (player last name, front and back jersey numbers, sleeve flags, and sponsor crests) is included at zero extra charge with dye sublimation.',
    sort_order: 4
  },
  {
    category: 'artwork',
    question: 'What file formats do you accept for team logos?',
    answer: 'We prefer vector formats: AI, EPS, SVG, or high-resolution vector PDF. If you only have PNG or JPG files, our artwork team will vectorize and clean them up for free.',
    sort_order: 5
  },
  {
    category: 'shipping',
    question: 'Do you ship internationally?',
    answer: 'Yes, we manufacture and ship directly worldwide, including the United States, Canada, United Kingdom, Australia, and European Union with door-to-door tracking.',
    sort_order: 6
  }
];

async function runSeed() {
  console.log('Initializing schema and seeding Neon PostgreSQL...');
  await ensureSchema();

  // 1. Admin account (migrated cleanly from legacy Snowtop portal)
  await query(
    `INSERT INTO admin_users (username, email, password_hash, role, is_active)
     VALUES ($1, $2, $3, 'superadmin', true)
     ON CONFLICT (username) DO NOTHING`,
    [
      'murtza',
      'murtza@gmail.com',
      'c256808d6a23e034b0f70dba55e16e5e:e3b6a7b46bc948f662720f8adbef6a7de6e30013691f2e1ff7a23f900a1a2f6a53651d6b7314dcbb3f0d2787f791f7ab9d0df5e968669e0d2f6f32b1a1726aaa'
    ]
  );

  // 2. Site Settings
  await query(
    `INSERT INTO site_settings (
       id, site_name, phone, whatsapp, email, address, worldwide_shipping,
       working_hours_weekday, working_hours_weekend, support_hours, dispatch_info,
       about_text, turnaround_badge, factory_badge, proofs_badge, min_order_badge, copyright_text,
       facebook_url, instagram_url, threads_url
     ) VALUES (
       1, 'Snowtop Sports', '+923040999605', '+923040999605', 'snowtopsports@gmail.com',
       'Defence Road, Near GEPCO Office, Sialkot, Pakistan',
       'Worldwide Express Delivery (USA, UK, Europe, Australia)',
       'Monday - Saturday: 09:00 - 20:00 PKT',
       'Sunday: Production Only',
       'WhatsApp Support: 24/7 Available',
       'Order Dispatch: Worldwide Daily',
       'Custom sportswear manufacturer specializing in sublimated teamwear, 7v7 football uniforms, compression apparel, and complete team kits.',
       '7-10 DAYS', 'FACTORY DIRECT', 'FREE 3D', '10+ KITS',
       '© 2026 Snowtop Sports. All rights reserved.',
       'https://www.facebook.com/share/1CYNjRzK7C/?mibextid=wwXIfr',
       'https://www.instagram.com/snowtop_sports?lqvp=MWs0eXhtbnVzc3I0Yw%3D%3D&utm_source=qr',
       'https://www.threads.com/@snowtop_sports?igshid=NTc4MTIwNjQ2YQ=='
     )
     ON CONFLICT (id) DO NOTHING`
  );

  // 3. Categories & Subcategories
  const catMap = new Map();
  const subMap = new Map();

  for (const c of CATEGORY_SEED) {
    const res = await query(
      `INSERT INTO categories (name, slug, caption, description, image, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       ON CONFLICT (name) DO UPDATE SET caption = EXCLUDED.caption, image = EXCLUDED.image
       RETURNING id, name`,
      [c.name, slugify(c.name, 'cat'), c.caption, c.description, c.image, c.sort_order]
    );
    const catRow = res.rows[0];
    catMap.set(catRow.name.toLowerCase(), catRow);

    for (let i = 0; i < c.subcategories.length; i++) {
      const subName = c.subcategories[i];
      const subRes = await query(
        `INSERT INTO subcategories (category_id, name, slug, sort_order, is_active)
         VALUES ($1, $2, $3, $4, true)
         ON CONFLICT (category_id, name) DO UPDATE SET sort_order = EXCLUDED.sort_order
         RETURNING id, name`,
        [catRow.id, subName, slugify(subName, 'sub'), i + 1]
      );
      subMap.set(`${catRow.id}:${subName.toLowerCase()}`, subRes.rows[0]);
    }
  }

  // 4. Products (seed if empty)
  const existingProds = await query('SELECT COUNT(*)::int AS count FROM products');
  if (existingProds.rows[0].count === 0) {
    for (let i = 0; i < PRODUCT_SEED.length; i++) {
      const p = PRODUCT_SEED[i];
      const catRow = catMap.get(p.category.toLowerCase());
      const subRow = catRow ? subMap.get(`${catRow.id}:${p.subcategory.toLowerCase()}`) : null;
      await query(
        `INSERT INTO products (
          sku, name, category_id, subcategory_id, category, subcategory,
          badge, price, image, back_image, sleeve, fit, fabric, color,
          description, show_in_carousel, sort_order, is_active
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11, $12, $13, $14,
          $15, $16, $17, true
        ) ON CONFLICT (sku) DO NOTHING`,
        [
          p.sku,
          p.name,
          catRow?.id || null,
          subRow?.id || null,
          catRow?.name || p.category,
          subRow?.name || p.subcategory,
          p.badge,
          p.price,
          p.image,
          p.back_image,
          p.sleeve,
          p.fit,
          p.fabric,
          p.color,
          `Engineered for tournament play with ${p.fabric} and full-bleed fade-proof dye sublimation.`,
          p.show_in_carousel,
          i + 1
        ]
      );
    }
  }

  // 5. Hero 3D Cards
  const existingHero = await query('SELECT COUNT(*)::int AS count FROM hero_cards');
  if (existingHero.rows[0].count === 0) {
    for (const h of HERO_SEED) {
      await query(
        'INSERT INTO hero_cards (name, tag, front_img, back_img, sort_order, is_active) VALUES ($1, $2, $3, $4, $5, true)',
        [h.name, h.tag, h.front_img, h.back_img, h.sort_order]
      );
    }
  }

  // 6. Athlete Runway Kits
  const existingRunway = await query('SELECT COUNT(*)::int AS count FROM runway_kits');
  if (existingRunway.rows[0].count === 0) {
    for (const r of RUNWAY_SEED) {
      await query(
        `INSERT INTO runway_kits (pill_label, swatch_bg, title, description, fabric, color, image, alt_text, sort_order, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)`,
        [r.pill_label, r.swatch_bg, r.title, r.description, r.fabric, r.color, r.image, r.alt_text, r.sort_order]
      );
    }
  }

  // 7. Explore Categories
  const existingExplore = await query('SELECT COUNT(*)::int AS count FROM explore_categories');
  if (existingExplore.rows[0].count === 0) {
    for (const e of EXPLORE_SEED) {
      await query(
        `INSERT INTO explore_categories (code, division, name, description, slug, catalog_cat, image, cutout, cover, sort_order, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true)
         ON CONFLICT (slug) DO NOTHING`,
        [e.code, e.division, e.name, e.description, slugify(e.name, 'exp'), e.catalog_cat, e.image, e.cutout, e.cover, e.sort_order]
      );
    }
  }

  // 8. Testimonials
  const existingTestimonials = await query('SELECT COUNT(*)::int AS count FROM testimonials');
  if (existingTestimonials.rows[0].count === 0) {
    for (const t of TESTIMONIAL_SEED) {
      await query(
        'INSERT INTO testimonials (author, role, sport, quote, avatar, rating, sort_order, is_active) VALUES ($1, $2, $3, $4, $5, $6, $7, true)',
        [t.author, t.role, t.sport, t.quote, t.avatar, t.rating, t.sort_order]
      );
    }
  }

  // 9. FAQs
  const existingFaqs = await query('SELECT COUNT(*)::int AS count FROM faqs');
  if (existingFaqs.rows[0].count === 0) {
    for (const f of FAQ_SEED) {
      await query(
        'INSERT INTO faqs (category, question, answer, sort_order, is_active) VALUES ($1, $2, $3, $4, true)',
        [f.category, f.question, f.answer, f.sort_order]
      );
    }
  }

  // 10. Initial Sample Order
  await query(
    `INSERT INTO orders (
      order_number, customer_name, email, phone, team_name, sport,
      product_title, fabric, size_summary, delivery_address,
      items_count, total, status, tracking_carrier, tracking_number,
      tracking_status_text, notes
    ) VALUES (
      'ST-394812', 'Coach Marcus Clark', 'coach@raptors.com', '+1 (555) 431-8910',
      'Texas Raptors 7v7', '7v7 Football', 'Apex 7v7 Jersey', '4-Way Compression (260 GSM)',
      'Mixed XS-3XL', 'Dallas, TX', 24, 912.00, 'In Transit',
      'FedEx Priority Freight', '783921049281',
      'Shipment departed distribution hub in Dallas, TX.',
      'Home & Away Sublimated Compression Tops & Shorts'
    ) ON CONFLICT (order_number) DO NOTHING`
  );

  console.log('Neon PostgreSQL database seeded cleanly.');
  if (pool) await pool.end();
}

runSeed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  if (pool) await pool.end().catch(() => {});
  process.exit(1);
});
