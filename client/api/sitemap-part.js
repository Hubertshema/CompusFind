import {
  fetchSitemapItems,
  getSiteUrl,
  renderUrlSet,
  sendError,
  sitemapHeaders,
} from '../api-lib/seo.js';

export default async function handler(req, res) {
  try {
    const partValue = String(req.query.part || '');
    if (!/^[1-9]\d*$/.test(partValue)) {
      return res.status(400).send('Invalid sitemap part.');
    }
    const part = Number(partValue);
    if (!Number.isSafeInteger(part)) return res.status(400).send('Invalid sitemap part.');

    const { items, pagination } = await fetchSitemapItems(part, 1000);
    if (part > pagination.totalPages) {
      return res.status(404).send('Sitemap part not found.');
    }

    const siteUrl = getSiteUrl();
    sitemapHeaders(res);
    return res.status(200).send(
      renderUrlSet(
        items.map((item) => ({
          loc: `${siteUrl}/items/${item.id}`,
          lastmod: item.updatedAt,
          changefreq: 'daily',
          priority: '0.7',
        }))
      )
    );
  } catch (error) {
    return sendError(res, error);
  }
}
