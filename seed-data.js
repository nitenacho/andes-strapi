/**
 * Script to seed Strapi with brands and pages for Andes Motor monitoring.
 * Run after Strapi is up: node seed-data.js
 * Requires: STRAPI_URL and STRAPI_TOKEN env vars (or defaults below).
 */
// Uses Node 18+ built-in fetch

const STRAPI_URL = process.env.STRAPI_URL || 'http://localhost:1337';
const STRAPI_TOKEN = process.env.STRAPI_TOKEN;

if (!STRAPI_TOKEN) {
  console.error('ERROR: Set STRAPI_TOKEN env var (get it from Strapi admin → Settings → API Tokens)');
  process.exit(1);
}

const headers = {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${STRAPI_TOKEN}`,
};

const BRANDS_DATA = [
  {
    Name: 'Maxus',
    pages: [
      { Name: 'Home Maxus', URL: 'https://www.maxus.cl', Category: 'Home', Viewport: 'Desktop' },
      { Name: 'Ficha T60', URL: 'https://www.maxus.cl/camionetas/t60/', Category: 'Pickup', Viewport: 'Desktop' },
      { Name: 'Ficha T90', URL: 'https://www.maxus.cl/camionetas/t90/', Category: 'Pickup', Viewport: 'Desktop' },
      { Name: 'Ficha D60', URL: 'https://www.maxus.cl/suv/d60/', Category: 'SUV', Viewport: 'Desktop' },
      { Name: 'Ficha V80', URL: 'https://www.maxus.cl/vans/v80/', Category: 'Vans', Viewport: 'Desktop' },
      { Name: 'Ficha Deliver 9', URL: 'https://www.maxus.cl/vans/deliver-9/', Category: 'Vans', Viewport: 'Desktop' },
    ],
  },
  {
    Name: 'Kaiyi',
    pages: [
      { Name: 'Home Kaiyi', URL: 'https://www.kaiyi.cl', Category: 'Home', Viewport: 'Desktop' },
      { Name: 'Ficha X3', URL: 'https://www.kaiyi.cl/modelos/x3/', Category: 'SUV', Viewport: 'Desktop' },
      { Name: 'Ficha X3 Pro', URL: 'https://www.kaiyi.cl/modelos/x3-pro/', Category: 'SUV', Viewport: 'Desktop' },
    ],
  },
  {
    Name: 'Soueast',
    pages: [
      { Name: 'Home Soueast', URL: 'https://www.soueast.cl', Category: 'Home', Viewport: 'Desktop' },
      { Name: 'Ficha DX3', URL: 'https://www.soueast.cl/modelos/dx3/', Category: 'SUV', Viewport: 'Desktop' },
      { Name: 'Ficha DX7', URL: 'https://www.soueast.cl/modelos/dx7/', Category: 'SUV', Viewport: 'Desktop' },
    ],
  },
  {
    Name: 'Jetour',
    pages: [
      { Name: 'Home Jetour', URL: 'https://www.jetour.cl', Category: 'Home', Viewport: 'Desktop' },
      { Name: 'Ficha X70', URL: 'https://www.jetour.cl/modelos/x70/', Category: 'SUV', Viewport: 'Desktop' },
      { Name: 'Ficha X70 Plus', URL: 'https://www.jetour.cl/modelos/x70-plus/', Category: 'SUV', Viewport: 'Desktop' },
      { Name: 'Ficha Dashing', URL: 'https://www.jetour.cl/modelos/dashing/', Category: 'SUV', Viewport: 'Desktop' },
    ],
  },
  {
    Name: 'Foton',
    pages: [
      { Name: 'Home Foton', URL: 'https://www.foton.cl', Category: 'Home', Viewport: 'Desktop' },
      { Name: 'Ficha G7', URL: 'https://www.foton.cl/camionetas/g7/', Category: 'Pickup', Viewport: 'Desktop' },
      { Name: 'Ficha G9', URL: 'https://www.foton.cl/camionetas/g9/', Category: 'Pickup', Viewport: 'Desktop' },
      { Name: 'Ficha TM3', URL: 'https://www.foton.cl/camiones-livianos/tm3/', Category: 'Camiones', Viewport: 'Desktop' },
      { Name: 'Ficha eAumark', URL: 'https://www.foton.cl/camiones-electricos/eaumark/', Category: 'Camiones', Viewport: 'Desktop' },
    ],
  },
];

async function createBrand(name) {
  const res = await fetch(`${STRAPI_URL}/api/brands`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ data: { Name: name } }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to create brand ${name}: ${res.status} ${text}`);
  }
  const json = await res.json();
  return json.data.id;
}

async function createPage(page, brandId) {
  const res = await fetch(`${STRAPI_URL}/api/pages`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      data: {
        Name: page.Name,
        URL: page.URL,
        IsActive: true,
        Brand: brandId,
        Category: page.Category,
        Viewport: page.Viewport,
        IgnoreSelectors: [
          '.cookie-banner', '.chat-widget', '[class*="popup"]',
          '[class*="modal"]', '[id*="chat"]', '.reCAPTCHA',
        ],
      },
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to create page ${page.Name}: ${res.status} ${text}`);
  }
  return (await res.json()).data.id;
}

async function main() {
  console.log(`Seeding Strapi at ${STRAPI_URL}...`);
  let totalPages = 0;
  for (const brand of BRANDS_DATA) {
    console.log(`\nCreating brand: ${brand.Name}`);
    const brandId = await createBrand(brand.Name);
    console.log(`  Brand ID: ${brandId}`);
    for (const page of brand.pages) {
      const pageId = await createPage(page, brandId);
      console.log(`  Page: ${page.Name} (ID: ${pageId})`);
      totalPages++;
    }
  }
  console.log(`\n✅ Seed complete: ${BRANDS_DATA.length} brands, ${totalPages} pages`);
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
