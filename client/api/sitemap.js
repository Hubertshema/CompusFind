import {
  escapeXml,
  fetchSitemapItems,
  getSiteUrl,
  renderUrlSet,
  sendError,
  sitemapHeaders,
} from '../api-lib/seo.js';

export default async function handler(_req, res) {
  try {
    const siteUrl = getSiteUrl();
    const { items, pagination } = await fetchSitemapItems(1, 1000);
    const total = pagination.total;

    sitemapHeaders(res);
    const publicRoutes = ['/', '/lost', '/found', '/help', '/privacy', '/terms'];
    if (total + publicRoutes.length <= 1000) {
      const staticUrls = publicRoutes.map((path, index) => ({
        loc: `${siteUrl}${path}`,
        changefreq: index === 0 ? 'daily' : 'weekly',
        priority: index === 0 ? '1.0' : index < 3 ? '0.8' : '0.4',
      }));
      const itemUrls = items.map((item) => ({
        loc: `${siteUrl}/items/${item.id}`,
        lastmod: item.updatedAt,
        changefreq: 'daily',
        priority: '0.7',
      }));
      return res.status(200).send(renderUrlSet([...staticUrls, ...itemUrls]));
    }

    const sitemapCount = Math.ceil(total / 1000);
    const indexEntries = [
      `<sitemap><loc>${escapeXml(`${siteUrl}/sitemap-static.xml`)}</loc></sitemap>`,
      ...Array.from({ length: sitemapCount }, (_, index) => {
        const part = index + 1;
        return `<sitemap><loc>${escapeXml(`${siteUrl}/sitemap-${part}.xml`)}</loc></sitemap>`;
      }),
    ].join('');
    return res
      .status(200)
      .send(
        `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${indexEntries}</sitemapindex>`
      );
  } catch (error) {
    return sendError(res, error);
  }
}
