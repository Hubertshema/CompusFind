const originArgumentIndex = process.argv.indexOf('--origin');
const positionalOrigin = process.argv.find((argument) => /^https?:\/\//i.test(argument));
const origin =
  originArgumentIndex >= 0
    ? process.argv[originArgumentIndex + 1]
    : process.env.SEO_AUDIT_ORIGIN || positionalOrigin || 'http://localhost:3000';
const publicRoutes = ['/', '/lost', '/found'];
const failures = [];

function fail(message) {
  failures.push(message);
  console.error(`FAIL ${message}`);
}

function attributeValue(tag, name) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = tag.match(new RegExp(`\\b${escapedName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match?.[1] || match?.[2] || match?.[3] || '';
}

async function get(url) {
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
}

async function auditPage(path) {
  let response;
  try {
    response = await get(new URL(path, origin));
  } catch (error) {
    fail(`${path} could not be fetched: ${error.message}`);
    return;
  }

  if (response.status !== 200) {
    fail(`${path} returned HTTP ${response.status}; expected 200.`);
    return;
  }

  const html = await response.text();
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const descriptionTag = html.match(/<meta\b[^>]*name=["']description["'][^>]*>/i)?.[0] || '';
  const canonicalTag = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0] || '';
  const description = attributeValue(descriptionTag, 'content');
  const canonical = attributeValue(canonicalTag, 'href');
  const h1Count = (html.match(/<h1(?:\s|>)/gi) || []).length;

  if (!title) fail(`${path} has no server-returned <title>.`);
  if (title && title.length > 60) fail(`${path} title is ${title.length} characters; maximum is 60.`);
  if (!description) fail(`${path} has no server-returned meta description.`);
  if (description && (description.length < 140 || description.length > 160)) {
    fail(`${path} description is ${description.length} characters; expected 140-160.`);
  }
  if (!canonical) fail(`${path} has no server-returned canonical link.`);
  if (h1Count !== 1) fail(`${path} has ${h1Count} server-returned <h1> elements; expected exactly 1.`);
  console.log(`HTTP ${response.status} ${path} | title: ${title || '(missing)'}`);
}

async function auditDiscoveryFiles() {
  let robotsResponse;
  try {
    robotsResponse = await get(new URL('/robots.txt', origin));
  } catch (error) {
    fail(`/robots.txt could not be fetched: ${error.message}`);
    return;
  }
  if (robotsResponse.status !== 200) {
    fail(`/robots.txt returned HTTP ${robotsResponse.status}.`);
  } else {
    const robots = await robotsResponse.text();
    if (!/^Sitemap:\s+\S+/im.test(robots)) fail('/robots.txt has no Sitemap declaration.');
    if (!/Disallow:\s+\/api\//i.test(robots)) fail('/robots.txt does not disallow /api/.');
    console.log('HTTP 200 /robots.txt');
  }

  let sitemapResponse;
  try {
    sitemapResponse = await get(new URL('/sitemap.xml', origin));
  } catch (error) {
    fail(`/sitemap.xml could not be fetched: ${error.message}`);
    return;
  }
  if (sitemapResponse.status !== 200) {
    fail(`/sitemap.xml returned HTTP ${sitemapResponse.status}.`);
    return;
  }

  const sitemap = await sitemapResponse.text();
  const isSitemapIndex = /<sitemapindex\b/.test(sitemap);
  const rootTag = isSitemapIndex ? 'sitemapindex' : 'urlset';
  if (!new RegExp(`<${rootTag}\\b[\\s\\S]*</${rootTag}>`).test(sitemap)) {
    fail('/sitemap.xml is not a sitemap urlset or sitemap index.');
  } else {
    console.log('HTTP 200 /sitemap.xml');
  }

  const entries = [
    ...sitemap.matchAll(isSitemapIndex ? /<sitemap>([\s\S]*?)<\/sitemap>/g : /<url>([\s\S]*?)<\/url>/g),
  ];
  if (!entries.length) fail('/sitemap.xml contains no sitemap entries.');
  for (const [entry] of entries) {
    if (!/<loc>[^<]+<\/loc>/.test(entry)) fail('/sitemap.xml contains an entry without a valid <loc>.');
  }

  if (isSitemapIndex) {
    for (const [, entry] of entries.slice(0, 3)) {
      const location = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
      if (!location) continue;
      try {
        const childUrl = new URL(location);
        if (childUrl.origin !== new URL(origin).origin) continue;
        const childResponse = await get(childUrl);
        const childSitemap = await childResponse.text();
        if (childResponse.status !== 200 || !/<urlset\b[\s\S]*<\/urlset>/.test(childSitemap)) {
          fail(`${childUrl.pathname} is not a valid sitemap URL set.`);
        }
      } catch (error) {
        fail(`Sitemap child ${location} could not be checked: ${error.message}`);
      }
    }
  }
}

async function main() {
  for (const route of publicRoutes) await auditPage(route);
  await auditDiscoveryFiles();

  if (failures.length) {
    console.error(`\nSEO audit found ${failures.length} issue(s).`);
    process.exitCode = 1;
    return;
  }
  console.log('\nSEO audit passed.');
}

main().catch((error) => {
  console.error(`SEO audit failed: ${error.message}`);
  process.exitCode = 1;
});
