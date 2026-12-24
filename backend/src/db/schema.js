export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) UNIQUE NOT NULL,
  slug VARCHAR(120) UNIQUE NOT NULL,
  caption VARCHAR(255) DEFAULT '',
  description TEXT DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subcategories (
  id SERIAL PRIMARY KEY,
  category_id INT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(150) NOT NULL,
  description TEXT DEFAULT '',
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (category_id, name)
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(60) UNIQUE,
  name VARCHAR(255) NOT NULL,
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  subcategory_id INT REFERENCES subcategories(id) ON DELETE SET NULL,
  category VARCHAR(120) NOT NULL DEFAULT '',
  subcategory VARCHAR(150) DEFAULT '',
  badge VARCHAR(80) DEFAULT '',
  price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  image TEXT NOT NULL DEFAULT '',
  back_image TEXT DEFAULT '',
  sleeve VARCHAR(80) DEFAULT 'Short Sleeve',
  fit VARCHAR(80) DEFAULT 'Pro Fit',
  fabric VARCHAR(120) DEFAULT '4-Way Stretch',
  color VARCHAR(120) DEFAULT '',
  description TEXT DEFAULT '',
  sizes_available JSONB DEFAULT '["XS","S","M","L","XL","2XL","3XL","4XL"]',
  show_sizes BOOLEAN DEFAULT TRUE,
  show_in_carousel BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS hero_cards (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  tag VARCHAR(80) NOT NULL DEFAULT '',
  front_img TEXT NOT NULL,
  back_img TEXT NOT NULL DEFAULT '',
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS runway_kits (
  id SERIAL PRIMARY KEY,
  series_label VARCHAR(120) NOT NULL DEFAULT '7V7 ARENA SERIES',
  pill_label VARCHAR(80) NOT NULL,
  swatch_bg VARCHAR(32) NOT NULL DEFAULT '#E50914',
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  fabric VARCHAR(120) NOT NULL DEFAULT '',
  fit_profile VARCHAR(120) NOT NULL DEFAULT 'Pro Second-Skin 7v7 Fit',
  stitching VARCHAR(120) NOT NULL DEFAULT '4-Needle Reinforced Flatlock',
  color VARCHAR(120) NOT NULL DEFAULT '',
  target_category VARCHAR(120) NOT NULL DEFAULT '',
  image TEXT NOT NULL,
  alt_text TEXT DEFAULT '',
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS explore_categories (
  id SERIAL PRIMARY KEY,
  code VARCHAR(16) NOT NULL DEFAULT '01',
  division VARCHAR(120) NOT NULL DEFAULT '',
  name VARCHAR(150) NOT NULL,
  description TEXT DEFAULT '',
  slug VARCHAR(150) UNIQUE NOT NULL,
  catalog_cat VARCHAR(150) DEFAULT '',
  image TEXT NOT NULL,
  cutout BOOLEAN DEFAULT FALSE,
  cover BOOLEAN DEFAULT FALSE,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  author VARCHAR(150) NOT NULL,
  role VARCHAR(150) NOT NULL DEFAULT '',
  sport VARCHAR(100) NOT NULL DEFAULT '',
  quote TEXT NOT NULL,
  avatar TEXT DEFAULT '',
  rating INT DEFAULT 5,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS faqs (
  id SERIAL PRIMARY KEY,
  category VARCHAR(50) NOT NULL DEFAULT 'ordering',
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(60) UNIQUE NOT NULL,
  customer_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(100) DEFAULT '',
  team_name VARCHAR(255) DEFAULT '',
  sport VARCHAR(120) DEFAULT '',
  product_id INT REFERENCES products(id) ON DELETE SET NULL,
  product_title VARCHAR(255) DEFAULT '',
  fabric VARCHAR(120) DEFAULT '',
  order_category VARCHAR(40) DEFAULT 'Men',
  size_summary TEXT DEFAULT '',
  size_breakdown JSONB DEFAULT '{}',
  delivery_address TEXT DEFAULT '',
  items_count INT DEFAULT 1,
  total NUMERIC(10, 2) DEFAULT 0.00,
  status VARCHAR(60) DEFAULT 'Order Received',
  tracking_carrier VARCHAR(120) DEFAULT 'FedEx Priority Freight',
  tracking_number VARCHAR(120) DEFAULT '',
  tracking_status_text TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inquiries (
  id SERIAL PRIMARY KEY,
  type VARCHAR(80) DEFAULT 'Contact Form',
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(100) DEFAULT '',
  sport VARCHAR(120) DEFAULT '',
  qty INT DEFAULT 10,
  subject VARCHAR(255) DEFAULT 'Team Inquiry',
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'new',
  reply_notes TEXT DEFAULT '',
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS artwork_requests (
  id SERIAL PRIMARY KEY,
  request_number VARCHAR(60) UNIQUE NOT NULL,
  customer_name VARCHAR(255) NOT NULL,
  contact_info VARCHAR(255) NOT NULL,
  product_name VARCHAR(255) DEFAULT '',
  order_category VARCHAR(40) DEFAULT 'Men',
  qty INT DEFAULT 20,
  size_breakdown JSONB DEFAULT '{}',
  team_name VARCHAR(255) DEFAULT '',
  player_number VARCHAR(20) DEFAULT '',
  player_name VARCHAR(120) DEFAULT '',
  colors_json JSONB DEFAULT '{}',
  logo_data TEXT DEFAULT '',
  logo_filename VARCHAR(255) DEFAULT '',
  back_logo_data TEXT DEFAULT '',
  back_logo_filename VARCHAR(255) DEFAULT '',
  size_chart_data TEXT DEFAULT '',
  size_chart_filename VARCHAR(255) DEFAULT '',
  notes TEXT DEFAULT '',
  status VARCHAR(60) DEFAULT 'Designer Assigned',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_settings (
  id INT PRIMARY KEY DEFAULT 1,
  site_name VARCHAR(255) NOT NULL DEFAULT 'Snowtop Sports',
  phone VARCHAR(100) DEFAULT '',
  whatsapp VARCHAR(100) DEFAULT '',
  email VARCHAR(255) DEFAULT '',
  address TEXT DEFAULT '',
  worldwide_shipping TEXT DEFAULT '',
  working_hours_weekday VARCHAR(255) DEFAULT '',
  working_hours_weekend VARCHAR(255) DEFAULT '',
  support_hours VARCHAR(255) DEFAULT '',
  dispatch_info VARCHAR(255) DEFAULT '',
  about_text TEXT DEFAULT '',
  about_banner_img TEXT DEFAULT '',
  about_step1_img TEXT DEFAULT '',
  about_step2_img TEXT DEFAULT '',
  about_step3_img TEXT DEFAULT '',
  about_step4_img TEXT DEFAULT '',
  facebook_url TEXT DEFAULT '',
  instagram_url TEXT DEFAULT '',
  threads_url TEXT DEFAULT '',
  turnaround_badge VARCHAR(100) DEFAULT '',
  factory_badge VARCHAR(100) DEFAULT '',
  proofs_badge VARCHAR(100) DEFAULT '',
  min_order_badge VARCHAR(100) DEFAULT '',
  copyright_text VARCHAR(255) DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'superadmin',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS schema_migrations (
  key VARCHAR(120) PRIMARY KEY,
  applied_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE products ADD COLUMN IF NOT EXISTS show_sizes BOOLEAN DEFAULT TRUE;
ALTER TABLE runway_kits ADD COLUMN IF NOT EXISTS series_label VARCHAR(120) NOT NULL DEFAULT '7V7 ARENA SERIES';
ALTER TABLE runway_kits ADD COLUMN IF NOT EXISTS fit_profile VARCHAR(120) NOT NULL DEFAULT 'Pro Second-Skin 7v7 Fit';
ALTER TABLE runway_kits ADD COLUMN IF NOT EXISTS stitching VARCHAR(120) NOT NULL DEFAULT '4-Needle Reinforced Flatlock';
ALTER TABLE runway_kits ADD COLUMN IF NOT EXISTS target_category VARCHAR(120) NOT NULL DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_banner_img TEXT DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_step1_img TEXT DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_step2_img TEXT DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_step3_img TEXT DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_step4_img TEXT DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS facebook_url TEXT DEFAULT 'https://www.facebook.com/share/1CYNjRzK7C/?mibextid=wwXIfr';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS instagram_url TEXT DEFAULT 'https://www.instagram.com/snowtop_sports?lqvp=MWs0eXhtbnVzc3I0Yw%3D%3D&utm_source=qr';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS threads_url TEXT DEFAULT 'https://www.threads.com/@snowtop_sports?igshid=NTc4MTIwNjQ2YQ==';
UPDATE site_settings SET email = 'snowtopsports@gmail.com' WHERE id = 1 AND (email IS NULL OR email = '' OR email = 'orders@snowtopsports.com');
UPDATE site_settings SET phone = '+923040999605', whatsapp = '+923040999605' WHERE id = 1 AND (phone IS NULL OR phone = '' OR phone = '+92 304 0999605');
UPDATE site_settings SET facebook_url = 'https://www.facebook.com/share/1CYNjRzK7C/?mibextid=wwXIfr' WHERE id = 1 AND (facebook_url IS NULL OR facebook_url = '');
UPDATE site_settings SET instagram_url = 'https://www.instagram.com/snowtop_sports?lqvp=MWs0eXhtbnVzc3I0Yw%3D%3D&utm_source=qr' WHERE id = 1 AND (instagram_url IS NULL OR instagram_url = '');
UPDATE site_settings SET threads_url = 'https://www.threads.com/@snowtop_sports?igshid=NTc4MTIwNjQ2YQ==' WHERE id = 1 AND (threads_url IS NULL OR threads_url = '');
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_category VARCHAR(40) DEFAULT 'Men';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS size_breakdown JSONB DEFAULT '{}';
ALTER TABLE orders ALTER COLUMN size_summary TYPE TEXT;
ALTER TABLE artwork_requests ADD COLUMN IF NOT EXISTS back_logo_data TEXT DEFAULT '';
ALTER TABLE artwork_requests ADD COLUMN IF NOT EXISTS back_logo_filename VARCHAR(255) DEFAULT '';
ALTER TABLE artwork_requests ADD COLUMN IF NOT EXISTS size_chart_data TEXT DEFAULT '';
ALTER TABLE artwork_requests ADD COLUMN IF NOT EXISTS size_chart_filename VARCHAR(255) DEFAULT '';
ALTER TABLE artwork_requests ADD COLUMN IF NOT EXISTS order_category VARCHAR(40) DEFAULT 'Men';
ALTER TABLE artwork_requests ADD COLUMN IF NOT EXISTS size_breakdown JSONB DEFAULT '{}';
ALTER TABLE subcategories ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_subcategories_cat ON subcategories(category_id);
CREATE INDEX IF NOT EXISTS idx_subcategories_sort ON subcategories(category_id, sort_order, id);
CREATE INDEX IF NOT EXISTS idx_products_cat ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_subcat ON products(subcategory_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
`;

export const HERO_SHOWCASE_10PACK = [
  { name: 'Snowtop #23 Teal Navy Basketball Kit', tag: 'Basketball', front_img: '/images/showcase/snowtop-23-teal-navy-basketball.png' },
  { name: 'Apex #23 Ice Blue Hooded 7v7 Kit', tag: '7v7 Compression', front_img: '/images/showcase/apex-23-ice-blue-hooded-7v7.png' },
  { name: 'Snowtop Athletics Cyan Zip Track Kit', tag: 'Track & Field', front_img: '/images/showcase/snowtop-athletics-cyan-track.png' },
  { name: 'Snowtop Gold Cyan Track & Field Set', tag: 'Track & Field', front_img: '/images/showcase/snowtop-gold-cyan-track-field.png' },
  { name: 'Phantom #07 Cyan Storm Hooded 7v7 Kit', tag: '7v7 Compression', front_img: '/images/showcase/phantom-07-cyan-hooded-7v7.png' },
  { name: 'Snowtop #24 Glacier Peak Basketball Kit', tag: 'Basketball', front_img: '/images/showcase/snowtop-24-glacier-basketball.png' },
  { name: 'Snowtop #24 Arctic Bolt Basketball Kit', tag: 'Basketball', front_img: '/images/showcase/snowtop-24-arctic-basketball.png' },
  { name: 'Titans #24 Crimson Gold Football Kit', tag: 'American Football', front_img: '/images/showcase/titans-24-crimson-gold-football.png' },
  { name: 'Snowtop #24 Obsidian Cyan Gold Kit', tag: 'Basketball', front_img: '/images/showcase/snowtop-24-obsidian-cyan-basketball.png' },
  { name: 'Vanguard #24 Black Gold Football Kit', tag: 'American Football', front_img: '/images/showcase/vanguard-24-black-gold-football.png' }
];

export const FLAG_7V7_PRODUCTS_PACK = [
  {
    sku: 'ST-7V7-001',
    name: 'Strong #3 Volt Lion Sleeveless 7v7 Uniform Set',
    category: 'SPORTS WEAR',
    subcategory: 'FLAG/7V7',
    badge: 'Arena Series',
    image: '/images/products/7v7/strong-3-volt-lion-7v7-kit.png',
    sleeve: 'Sleeveless',
    fit: 'Pro Compression Fit',
    fabric: '260 GSM 4-Way Stretch',
    color: 'Neon Volt / Jet Black',
    description:
      'Factory-direct custom sublimated sleeveless 7v7 flag football jersey and matching athletic shorts finished in high-visibility neon volt green and jet black. Built with 260 GSM 4-way stretch fabric, reinforced flatlock stitching, moisture-wicking ventilation, and crack-proof dye sublimation for custom club crests, names, and numbers.',
    sizes_available: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
    sort_order: 1
  },
  {
    sku: 'ST-7V7-002',
    name: 'Renegades #12 Cobalt Camo Hooded 7v7 Kit',
    category: 'SPORTS WEAR',
    subcategory: 'FLAG/7V7',
    badge: 'Hooded 7v7',
    image: '/images/products/7v7/renegades-12-cobalt-camo-hooded-7v7-kit.png',
    sleeve: 'Sleeveless Hooded',
    fit: 'Athletic 7v7 Fit',
    fabric: '260 GSM 4-Way Stretch',
    color: 'Cobalt Blue / Neon Lime',
    description:
      'Custom sleeveless hooded 7v7 game jersey paired with matching pocketless 7v7 shorts in a cobalt blue and neon lime digital camo colorway. Features a lined performance hood, sweat-wicking stretch mesh, double-stitched seams, and free 3D mockup customization for team rosters.',
    sizes_available: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
    sort_order: 2
  },
  {
    sku: 'ST-7V7-003',
    name: 'Flexicraft #7 Volt Hooded 7v7 Uniform Set',
    category: 'SPORTS WEAR',
    subcategory: 'FLAG/7V7',
    badge: 'Best Seller',
    image: '/images/products/7v7/flexicraft-7-neon-hooded-7v7-kit.png',
    sleeve: 'Sleeveless Hooded',
    fit: 'Athletic 7v7 Fit',
    fabric: '260 GSM 4-Way Stretch',
    color: 'Jet Black / Volt Green / Ice Blue',
    description:
      'Pro-level 7v7 hooded sleeveless top and matching performance shorts featuring crisp lightning wing side panels, ice-blue highlights, and a neon volt hood. Engineered with breathable 4-way stretch blend and reinforced bar-tack seams for tournament play.',
    sizes_available: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
    sort_order: 3
  },
  {
    sku: 'ST-7V7-004',
    name: 'Lil City #20 Crimson Lightning Hooded 7v7 Kit',
    category: 'SPORTS WEAR',
    subcategory: 'FLAG/7V7',
    badge: 'Tournament Ready',
    image: '/images/products/7v7/lil-city-20-crimson-hooded-7v7-kit.png',
    sleeve: 'Sleeveless Hooded',
    fit: 'Athletic 7v7 Fit',
    fabric: '250 GSM Aero-Mesh',
    color: 'Crimson Red / Jet Black / Cyan',
    description:
      'High-impact sleeveless hooded 7v7 uniform set in crimson red, matte black, and electric cyan lightning graphics with coordinating shorts. Crafted from 250 GSM breathable aero-mesh with anti-grab trim bindings, woven hem locker tag, and custom skyline branding.',
    sizes_available: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
    sort_order: 4
  },
  {
    sku: 'ST-7V7-005',
    name: 'Play #75 Ash Splatter Sleeveless Uniform Set',
    category: 'SPORTS WEAR',
    subcategory: 'FLAG/7V7',
    badge: 'Custom Sublimated',
    image: '/images/products/7v7/crimson-splatter-75-7v7-uniform-set.png',
    sleeve: 'Sleeveless',
    fit: 'Relaxed Athletic Fit',
    fabric: '240 GSM Breathable Mesh',
    color: 'Ash Grey / Crimson Red',
    description:
      'Custom all-over dye-sublimated sleeveless V-neck uniform and matching drawstring athletic shorts in distressed ash grey marble and crimson splatter graphics. Lightweight 240 GSM moisture-control mesh with ribbed crimson collar trim and custom roster numbering.',
    sizes_available: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
    sort_order: 5
  },
  {
    sku: 'ST-7V7-006',
    name: 'The Ville Rams Emerald Drip Uniform Set',
    category: 'SPORTS WEAR',
    subcategory: 'FLAG/7V7',
    badge: 'Team Edition',
    image: '/images/products/7v7/ville-rams-emerald-drip-7v7-set.png',
    sleeve: 'Sleeveless',
    fit: 'Tailored Athletic Fit',
    fabric: '250 GSM 4-Way Stretch',
    color: 'Jet Black / Crisp White / Emerald Green',
    description:
      'Custom three-piece team spirit and sideline uniform set featuring an emerald green, jet black, and white paint-drip sublimated V-neck top, coordinating bottom, and matching compression piece. Fade-resistant sublimation keeps deep blacks and crisp whites bright.',
    sizes_available: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
    sort_order: 6
  },
  {
    sku: 'ST-7V7-007',
    name: 'Vipers #10 Cobra Hooded 7v7 Uniform Set',
    category: 'SPORTS WEAR',
    subcategory: 'FLAG/7V7',
    badge: 'Pro 7v7 Series',
    image: '/images/products/7v7/vipers-10-cobra-hooded-7v7-kit.png',
    sleeve: 'Sleeveless Hooded',
    fit: 'Pro Compression Fit',
    fabric: '260 GSM 4-Way Stretch',
    color: 'Obsidian Black / Magenta / Electric Violet',
    description:
      'Signature custom sublimated 7v7 hooded compression jersey and matching compression shorts with full-front cobra illustration in magenta, electric violet, and deep obsidian. Second-skin 260 GSM compression blend with 4-needle flatlock seams for zero-drag agility.',
    sizes_available: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
    sort_order: 7
  }
];
