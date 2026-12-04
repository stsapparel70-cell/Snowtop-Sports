const fs = require('fs');
const path = require('path');

const steps = [
  { step: 18, name: 'homepage.html', title: 'Homepage' },
  { step: 22, name: 'catalog.html', title: 'Product Catalog & Category' },
  { step: 23, name: 'product-details.html', title: 'Product Details' },
  { step: 24, name: 'customizer.html', title: '3D Customizer Studio' },
  { step: 26, name: 'about.html', title: 'About Us' },
  { step: 27, name: 'contact.html', title: 'Contact' },
  { step: 28, name: 'faqs.html', title: 'FAQs' },
  { step: 29, name: 'homepage-rounded-red.html', title: 'Homepage Rounded Red' }
];

const brainDir = 'C:/Users/Waleed Hassan/.gemini/antigravity/brain/b4a09f6a-1d70-4790-927a-b734f52f6da9/.system_generated/steps';
const outDir = path.resolve('stitch_source');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

for (const s of steps) {
  const filePath = path.join(brainDir, s.step.toString(), 'output.txt');
  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, 'utf8');
    try {
      const data = JSON.parse(raw);
      if (data.html) {
        fs.writeFileSync(path.join(outDir, s.name), data.html, 'utf8');
        console.log(`Saved ${s.name} (${data.html.length} chars)`);
      } else {
        console.log(`No html field in step ${s.step}`);
      }
    } catch (e) {
      console.error(`Failed parsing step ${s.step}:`, e.message);
    }
  } else {
    console.log(`File does not exist: ${filePath}`);
  }
}
