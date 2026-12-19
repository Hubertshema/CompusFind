const { notifyIndexNow } = require('../src/services/indexNowService');

describe('IndexNow notifications', () => {
  const originalFetch = global.fetch;
  const originalKey = process.env.INDEXNOW_KEY;
  const originalSiteUrl = process.env.SITE_URL;
  const originalClientUrl = process.env.CLIENT_URL;

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.INDEXNOW_KEY;
    else process.env.INDEXNOW_KEY = originalKey;
    if (originalSiteUrl === undefined) delete process.env.SITE_URL;
    else process.env.SITE_URL = originalSiteUrl;
    if (originalClientUrl === undefined) delete process.env.CLIENT_URL;
    else process.env.CLIENT_URL = originalClientUrl;
    jest.restoreAllMocks();
  });

  it('skips notifications when IndexNow is not configured', async () => {
    delete process.env.INDEXNOW_KEY;
    delete process.env.SITE_URL;
    delete process.env.CLIENT_URL;
    global.fetch = jest.fn();

    await notifyIndexNow('item-id');

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('notifies IndexNow with the canonical item URL and verification endpoint', async () => {
    process.env.INDEXNOW_KEY = 'test-index-key';
    process.env.SITE_URL = 'https://campusfind.example/';
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });

    await notifyIndexNow('item-id');

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.indexnow.org/indexnow',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          host: 'campusfind.example',
          key: 'test-index-key',
          keyLocation: 'https://campusfind.example/test-index-key.txt',
          urlList: ['https://campusfind.example/items/item-id'],
        }),
      })
    );
  });

  it('logs provider errors without failing the content update', async () => {
    process.env.INDEXNOW_KEY = 'test-index-key';
    process.env.SITE_URL = 'https://campusfind.example';
    global.fetch = jest.fn().mockRejectedValue(new Error('network unavailable'));
    const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(notifyIndexNow('item-id')).resolves.toBeUndefined();

    expect(errorLog).toHaveBeenCalledWith('[IndexNow] Notification failed:', 'network unavailable');
  });
});
