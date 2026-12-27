import { mkdir, writeFile } from 'node:fs/promises';
import { loadEnv, preview } from 'vite';
import puppeteer from 'puppeteer';

const api = loadEnv('production', process.cwd()).VITE_API_URL;
const get = async (path) => {
  const res = await fetch(api + path);
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);
  return res.json();
};

const places = await get('/destinations');
const trips = await get('/trips');
const routes = [
  '/experiences', '/destinations', '/stays', '/about', '/contact',
  ...places.map((p) => `/destinations/${p.slug}`),
  ...trips.map((t) => `/trips/${t.slug}`),
  '/', // last, so the other pages load from the clean index.html
];

const server = await preview({ preview: { port: 4173 } });
const base = server.resolvedUrls.local[0].replace(/\/$/, '');
// Web security is off only so this local build can call your API
const browser = await puppeteer.launch({ args: ['--disable-web-security'] });
const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);

for (const route of routes) {
  await page.goto(base + route, { waitUntil: 'networkidle0' });
  await mkdir(`dist${route}`, { recursive: true });
  await writeFile(`dist${route === '/' ? '' : route}/index.html`, await page.content());
  console.log('Prerendered', route);
}

await browser.close();
server.httpServer.close();