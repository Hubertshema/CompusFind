const BRAND_NAME = 'CampusFind';
const DEFAULT_IMAGE = '/social-card.svg';
const PUBLIC_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const PRIVATE_ROBOTS = 'noindex, nofollow';

const PAGE_METADATA = {
  '/': {
    title: 'Campus Lost & Found',
    description:
      'Find lost belongings and report found items at your campus. Browse current listings, share helpful details, and help reunite students with what matters.',
  },
  '/lost': {
    title: 'Lost Items Near You',
    description:
      'Search campus lost-item reports by category, location, and date. Find a missing belonging and contact its reporter through CampusFind today.',
  },
  '/found': {
    title: 'Found Items on Campus',
    description:
      'Browse found belongings reported by students across campus. Check locations and dates, then contact a reporter to arrange a safe return today.',
  },
  '/auth': {
    title: 'Sign In or Register',
    description: 'Sign in to CampusFind to manage reports and contact students.',
    noindex: true,
  },
  '/about': {
    title: 'About CampusFind',
    description:
      'Learn about CampusFind, our mission to reunite campus communities with lost belongings through verified claims, real-time updates, and safe handovers.',
  },
  '/help': {
    title: 'Help and FAQs',
    description:
      'Get help searching campus reports, posting lost or found items, submitting a private claim, and arranging a safe handover. Find answers and support options.',
  },
  '/privacy': {
    title: 'Privacy Notice',
    description:
      'Read how CampusFind handles account details, public item reports, private claims, messages, uploaded photos, data retention, and privacy requests.',
  },
  '/terms': {
    title: 'Terms of Use',
    description:
      'Review CampusFind terms for account use, public reports, private claims, respectful messaging, safe exchanges, moderation, and service availability.',
  },
};

const PRIVATE_PATH =
  /^\/(admin|dashboard|profile|messages|my-reports|notifications|create|settings|search|auth)(\/|$)|^\/items\/[^/]+\/edit\/?$/;

function getSiteOrigin() {
  const configuredOrigin = import.meta.env?.VITE_SITE_URL;
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const origin = configuredOrigin || currentOrigin;

  try {
    return new URL(origin).origin;
  } catch {
    return '';
  }
}

function cleanCanonicalUrl(pathname, search = '') {
  const origin = getSiteOrigin();
  const normalizedPath = `/${pathname.split('/').filter(Boolean).join('/').toLowerCase()}`;
  const path = normalizedPath === '/' ? '/' : normalizedPath.replace(/\/+$/, '');
  const params = new URLSearchParams(search);

  for (const key of [...params.keys()]) {
    if (/^(utm_.+|ref|gclid|fbclid|msclkid)$/i.test(key)) params.delete(key);
  }

  const query = params.toString();
  return `${origin}${path}${query ? `?${query}` : ''}`;
}

function clampText(value, maxLength) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;
  const shortened = text.slice(0, maxLength - 1);
  const lastSpace = shortened.lastIndexOf(' ');
  return `${shortened.slice(0, lastSpace > maxLength * 0.65 ? lastSpace : maxLength - 1).trimEnd()}…`;
}

function makeDescription(value) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length >= 140) return clampText(text, 160);

  const expanded =
    `${text} Review the report details and contact the reporter on CampusFind to arrange a safe campus handover. ` +
    'Check the report location and date before you get in touch.';
  return clampText(expanded, 160);
}

function makeBreadcrumbs(pathname, pageTitle) {
  const origin = getSiteOrigin();
  const segments = pathname.split('/').filter(Boolean);
  const items = [{ name: 'Home', url: `${origin}/` }];

  if (segments.length === 0) return items;

  if (segments[0] === 'items') {
    items.push({ name: pageTitle, url: `${origin}${pathname}` });
    return items;
  }

  const sectionName = segments[0]
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  items.push({ name: sectionName, url: `${origin}/${segments[0]}` });

  if (segments.length > 1) {
    items.push({ name: pageTitle, url: `${origin}${pathname}` });
  }

  return items;
}

export function generateSEO({
  pathname = '/',
  search = '',
  title,
  description,
  image,
  imageAlt = 'CampusFind campus lost and found',
  type = 'website',
  noindex = false,
  structuredData = [],
} = {}) {
  const normalizedPath = `/${pathname.split('/').filter(Boolean).join('/').toLowerCase()}`;
  const route = normalizedPath === '/' ? '/' : normalizedPath.replace(/\/+$/, '');
  const defaults = PAGE_METADATA[route] || {};
  const pageTitle = clampText(title || defaults.title || 'Campus Lost & Found', 60);
  const fullTitle = pageTitle.includes(BRAND_NAME)
    ? pageTitle
    : clampText(`${pageTitle} | ${BRAND_NAME}`, 60);
  const pageDescription = makeDescription(
    description || defaults.description || 'Find and return lost belongings with CampusFind.'
  );
  const canonical = cleanCanonicalUrl(pathname, search);
  const origin = getSiteOrigin();
  const nonTrackingQuery = [...new URLSearchParams(search).keys()].some(
    (key) => !/^(utm_.+|ref|gclid|fbclid|msclkid)$/i.test(key)
  );
  const shouldNoindex = Boolean(
    noindex ||
      defaults.noindex ||
      PRIVATE_PATH.test(route) ||
      (nonTrackingQuery && ['/','/lost','/found'].includes(route))
  );
  const breadcrumbs = makeBreadcrumbs(route, pageTitle);
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: BRAND_NAME,
      url: `${origin}/`,
      publisher: { '@id': `${origin}/#organization` },
    },
    {
      '@type': 'Organization',
      '@id': `${origin}/#organization`,
      name: BRAND_NAME,
      url: `${origin}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${origin}/pwa-icon.svg`,
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    },
    ...structuredData,
  ];

  return {
    title: fullTitle,
    description: pageDescription,
    canonical,
    robots: shouldNoindex ? PRIVATE_ROBOTS : PUBLIC_ROBOTS,
    image: new URL(image || DEFAULT_IMAGE, `${origin || 'http://localhost'}/`).href,
    imageAlt,
    type,
    structuredData: { '@context': 'https://schema.org', '@graph': graph },
  };
}
