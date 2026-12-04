import fs from 'fs';
import path from 'path';

const hp = fs.readFileSync('stitch_source/homepage.html', 'utf8');
const cat = fs.readFileSync('stitch_source/catalog.html', 'utf8');
const pd = fs.readFileSync('stitch_source/product-details.html', 'utf8');
const faq = fs.readFileSync('stitch_source/faqs.html', 'utf8');

const catTree = cat.match(/const CATEGORY_TREE\s*=\s*(\[[\s\S]*?\]);\s*const CATALOG_PRODUCTS/)[1];
const catProds = cat.match(/const CATALOG_PRODUCTS\s*=\s*(\[[\s\S]*?\]);\s*const FILTER_GROUPS/)[1];
const filters = cat.match(/const FILTER_GROUPS\s*=\s*(\[[\s\S]*?\]);\s*let state/)[1];
const heroJerseys = hp.match(/const HERO_JERSEYS\s*=\s*(\[[\s\S]*?\]);\s*const stage/)[1];
const gallery = pd.match(/const GALLERY_ITEMS\s*=\s*(\[[\s\S]*?\]);\s*const mainImg/)[1];
const faqs = faq.match(/const FAQS\s*=\s*(\[[\s\S]*?\]);/)[1];

const outDir = path.resolve('src/data');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const content = `// Data extracted directly from Stitch project 10581063987308488192

export const CATEGORY_TREE = ${catTree};

export const CATALOG_PRODUCTS = ${catProds};

export const FILTER_GROUPS = ${filters};

export const HERO_JERSEYS = ${heroJerseys};

export const GALLERY_ITEMS = ${gallery};

export const FAQS = ${faqs};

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
`;

fs.writeFileSync(path.join(outDir, 'mockData.js'), content, 'utf8');
console.log('Successfully wrote src/data/mockData.js');
