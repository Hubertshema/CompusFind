export function getSiteUrl() {
  const configuredUrl = process.env.SITE_URL;
  if (!configuredUrl) {
    throw new Error('SITE_URL must be configured for SEO endpoints.');
  }

  const parsedUrl = new URL(configuredUrl);
  if (process.env.NODE_ENV === 'production' && parsedUrl.protocol !== 'https:') {
    throw new Error('SITE_URL must use HTTPS in production.');
  }

  return parsedUrl.origin;
}

export function getApiBaseUrl() {
  const configuredUrl = process.env.API_BASE_URL || process.env.VITE_API_BASE_URL;
  if (!configuredUrl) {
    throw new Error('API_BASE_URL must point to the public API origin and /api path.');
  }

  const parsedUrl = new URL(configuredUrl);
  return `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/+$/, '')}/`;
}

export async function fetchSitemapItems(page = 1, limit = 1000) {
  const endpoint = new URL('seo/items', getApiBaseUrl());
  endpoint.searchParams.set('page', String(page));
  endpoint.searchParams.set('limit', String(limit));

  const response = await fetch(endpoint, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) {
    throw new Error(`SEO item endpoint returned HTTP ${response.status}.`);
  }

  const payload = await response.json();
  if (!payload.success || !Array.isArray(payload.data.items)) {
    throw new Error('SEO item endpoint returned an invalid response.');
  }
  return payload.data;
}

export function sendError(res, error) {
  console.error('[SEO endpoint]', error);
  res.setHeader('Cache-Control', 'no-store');
  res.status(503).send('SEO endpoint is temporarily unavailable.');
}

export function renderUrlSet(urls) {
  const entries = urls
    .map(({ loc, lastmod, changefreq = 'weekly', priority = '0.6' }) => {
      const lastModified = lastmod
        ? `<lastmod>${new Date(lastmod).toISOString()}</lastmod>`
        : '';
      return `<url><loc>${escapeXml(loc)}</loc>${lastModified}<changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`;
}

export function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function sitemapHeaders(res) {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
}
