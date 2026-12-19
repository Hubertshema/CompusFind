const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

async function notifyIndexNow(itemId) {
  const key = process.env.INDEXNOW_KEY;
  const configuredSiteUrl = process.env.SITE_URL || process.env.CLIENT_URL;
  if (!key || !configuredSiteUrl || !itemId) return;

  try {
    const siteUrl = new URL(configuredSiteUrl).origin;
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(siteUrl).host,
        key,
        keyLocation: `${siteUrl}/${encodeURIComponent(key)}.txt`,
        urlList: [`${siteUrl}/items/${encodeURIComponent(itemId)}`],
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error(`[IndexNow] Request failed with HTTP ${response.status}.`);
    }
  } catch (error) {
    console.error('[IndexNow] Notification failed:', error.message);
  }
}

module.exports = { notifyIndexNow };
