import { getSiteUrl, sendError } from '../api-lib/seo.js';

export default function handler(_req, res) {
  try {
    const siteUrl = getSiteUrl();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(
      [
        'User-agent: Googlebot',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin/',
        'Disallow: /dashboard/',
        'Disallow: /private/',
        '',
        'User-agent: Bingbot',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin/',
        'Disallow: /dashboard/',
        'Disallow: /private/',
        '',
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin/',
        'Disallow: /dashboard/',
        'Disallow: /private/',
        'Disallow: /auth',
        'Disallow: /create',
        'Disallow: /messages',
        'Disallow: /my-reports',
        'Disallow: /notifications',
        'Disallow: /profile',
        'Disallow: /settings',
        'Disallow: /_next/',
        `Sitemap: ${siteUrl}/sitemap.xml`,
        '',
      ].join('\n')
    );
  } catch (error) {
    sendError(res, error);
  }
}
