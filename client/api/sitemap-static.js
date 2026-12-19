import { getSiteUrl, renderUrlSet, sendError, sitemapHeaders } from '../api-lib/seo.js';

export default function handler(_req, res) {
  try {
    const siteUrl = getSiteUrl();
    sitemapHeaders(res);
    return res.status(200).send(
      renderUrlSet([
        { loc: `${siteUrl}/`, changefreq: 'daily', priority: '1.0' },
        { loc: `${siteUrl}/lost`, changefreq: 'weekly', priority: '0.8' },
        { loc: `${siteUrl}/found`, changefreq: 'weekly', priority: '0.8' },
      ])
    );
  } catch (error) {
    return sendError(res, error);
  }
}
