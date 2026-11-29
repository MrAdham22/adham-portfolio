import type { APIRoute } from 'astro';

/** Both language versions, each pointing at the other (hreflang), built at build time. */
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://adham-elgendy.nixura-notion-worker.workers.dev');
  const en = new URL('/', base).href;
  const ar = new URL('/ar/', base).href;
  const alt = `<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="ar" href="${ar}"/>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${en}</loc>${alt}</url>
  <url><loc>${ar}</loc>${alt}</url>
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
