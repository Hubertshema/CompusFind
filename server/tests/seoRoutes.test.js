jest.mock('../src/models', () => ({
  Item: { findAndCountAll: jest.fn() },
}));

const express = require('express');
const request = require('supertest');
const { Item } = require('../src/models');
const seoRoutes = require('../src/routes/seoRoutes');

describe('SEO sitemap item endpoint', () => {
  const app = express();
  app.use('/api/seo', seoRoutes);

  afterEach(() => jest.clearAllMocks());

  it('returns only the selected page of open item sitemap fields', async () => {
    const updatedAt = new Date('2026-12-01T10:00:00.000Z');
    Item.findAndCountAll.mockResolvedValue({
      count: 1001,
      rows: [{ id: 'public-item-id', updatedAt }],
    });

    const response = await request(app).get('/api/seo/items?page=2&limit=1000');

    expect(response.status).toBe(200);
    expect(response.body.data.items).toEqual([{ id: 'public-item-id', updatedAt: updatedAt.toISOString() }]);
    expect(response.body.data.pagination).toEqual({
      page: 2,
      limit: 1000,
      total: 1001,
      totalPages: 2,
    });
    expect(Item.findAndCountAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'OPEN' },
        attributes: ['id', 'updatedAt'],
        limit: 1000,
        offset: 1000,
      })
    );
  });
});
