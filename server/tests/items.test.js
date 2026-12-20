const path = require('path');

process.env.NODE_ENV = 'test';
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const request = require('supertest');
const app = require('../src/app');
const { sequelize, User, Item, PostLike, PostView } = require('../src/models');

describe('Phase 2: Lost & Found Items, Search, Filters & Upload Validation', () => {
  const ownerEmail = `item.owner.${Date.now()}@campusfind.edu`;
  const otherEmail = `item.other.${Date.now()}@campusfind.edu`;
  const password = 'TestPassword123!';

  let ownerToken;
  let ownerId;
  let otherToken;
  let otherId;
  let categoryId;
  let createdItemId;

  beforeAll(async () => {
    const ownerRes = await request(app).post('/api/auth/register').send({
      fullName: 'Item Owner',
      email: ownerEmail,
      password,
    });
    ownerToken = ownerRes.body.data.token;
    ownerId = ownerRes.body.data.user.id;

    const otherRes = await request(app).post('/api/auth/register').send({
      fullName: 'Other Student',
      email: otherEmail,
      password,
    });
    otherToken = otherRes.body.data.token;
    otherId = otherRes.body.data.user.id;

    const catRes = await request(app).get('/api/categories');
    categoryId = catRes.body.data.categories[0].id;
  });

  afterAll(async () => {
    if (createdItemId) {
      await Item.destroy({ where: { id: createdItemId }, force: true });
    }
    if (ownerId) {
      await User.destroy({ where: { id: ownerId }, force: true });
    }
    if (otherId) {
      await User.destroy({ where: { id: otherId }, force: true });
    }
    await sequelize.close();
  });

  it('lists public categories and campuses', async () => {
    const [catRes, campusRes] = await Promise.all([
      request(app).get('/api/categories'),
      request(app).get('/api/campuses'),
    ]);

    expect(catRes.statusCode).toBe(200);
    expect(catRes.body.data.categories.length).toBeGreaterThan(0);
    expect(campusRes.statusCode).toBe(200);
    expect(campusRes.body.data.campuses.length).toBeGreaterThan(0);
  });

  it('rejects unauthenticated item creation with 401', async () => {
    const res = await request(app).post('/api/items').send({
      type: 'LOST',
      title: 'Lost Calculator',
      description: 'Casio scientific calculator lost near engineering hall',
      categoryId,
      location: 'Engineering Hall',
      itemDate: '2026-12-18',
    });

    expect(res.statusCode).toBe(401);
  });

  it('creates a LOST item report for an authenticated student', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        type: 'LOST',
        title: 'Blue Dell Laptop Charger',
        description: '65W USB-C laptop charger left in the main library second floor',
        categoryId,
        location: 'Main Library 2nd Floor',
        itemDate: '2026-12-18',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.item.type).toBe('LOST');
    expect(res.body.data.item.status).toBe('OPEN');
    expect(res.body.data.item.viewCount).toBe(0);
    expect(res.body.data.item.likeCount).toBe(0);
    createdItemId = res.body.data.item.id;
  });

  it('requires authentication and keeps likes unique for each user and item', async () => {
    const unauthorizedRes = await request(app).post(`/api/posts/${createdItemId}/like`);
    expect(unauthorizedRes.statusCode).toBe(401);

    const firstLike = await request(app)
      .post(`/api/posts/${createdItemId}/like`)
      .set('Authorization', `Bearer ${otherToken}`);
    const duplicateLike = await request(app)
      .post(`/api/posts/${createdItemId}/like`)
      .set('Authorization', `Bearer ${otherToken}`);
    const secondUserLike = await request(app)
      .post(`/api/posts/${createdItemId}/like`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(firstLike.statusCode).toBe(200);
    expect(duplicateLike.body.data.likeCount).toBe(1);
    expect(secondUserLike.body.data.likeCount).toBe(2);

    const currentLikes = await request(app)
      .get(`/api/posts/${createdItemId}/likes`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(currentLikes.body.data).toMatchObject({ likeCount: 2, isLiked: true });

    const unlike = await request(app)
      .delete(`/api/posts/${createdItemId}/like`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(unlike.body.data).toMatchObject({ likeCount: 1, isLiked: false });

    await request(app)
      .delete(`/api/posts/${createdItemId}/like`)
      .set('Authorization', `Bearer ${ownerToken}`);
  });

  it('deduplicates authenticated and anonymous views and excludes the author', async () => {
    const authorView = await request(app)
      .post(`/api/posts/${createdItemId}/view`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(authorView.body.data).toMatchObject({ viewCount: 0, counted: false });

    const visitor = request.agent(app);
    const firstView = await visitor.post(`/api/posts/${createdItemId}/view`);
    const repeatedView = await visitor.post(`/api/posts/${createdItemId}/view`);
    expect(firstView.body.data).toMatchObject({ viewCount: 1, counted: true });
    expect(repeatedView.body.data).toMatchObject({ viewCount: 1, counted: false });

    const studentView = await request(app)
      .post(`/api/posts/${createdItemId}/view`)
      .set('Authorization', `Bearer ${otherToken}`);
    const repeatedStudentView = await request(app)
      .post(`/api/posts/${createdItemId}/view`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(studentView.body.data).toMatchObject({ viewCount: 2, counted: true });
    expect(repeatedStudentView.body.data).toMatchObject({ viewCount: 2, counted: false });

    const savedItem = await Item.findByPk(createdItemId);
    expect(savedItem.viewCount).toBe(2);
    expect(await PostView.count({ where: { itemId: createdItemId } })).toBe(2);
  });

  it('searches and filters items with pagination', async () => {
    const res = await request(app).get('/api/items').query({
      search: 'Dell Laptop Charger',
      type: 'LOST',
      location: 'Library',
      page: 1,
      limit: 5,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items.some((i) => i.id === createdItemId)).toBe(true);
    expect(res.body.data.pagination.page).toBe(1);
    expect(res.body.data.pagination.limit).toBe(5);
  });

  it('rejects invalid image file types during upload', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${ownerToken}`)
      .field('type', 'FOUND')
      .field('title', 'Found Notebook')
      .field('description', 'Spiral notebook found in lecture theater A')
      .field('categoryId', categoryId)
      .field('location', 'Lecture Theater A')
      .field('itemDate', '2026-12-18')
      .attach('images', Buffer.from('plain text file'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects images larger than 5 MB', async () => {
    const oversizedBuffer = Buffer.alloc(5 * 1024 * 1024 + 1024);
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${ownerToken}`)
      .field('type', 'FOUND')
      .field('title', 'Found Backpack')
      .field('description', 'Black backpack found near cafeteria entrance')
      .field('categoryId', categoryId)
      .field('location', 'Student Cafeteria')
      .field('itemDate', '2026-12-18')
      .attach('images', oversizedBuffer, {
        filename: 'huge.jpg',
        contentType: 'image/jpeg',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('forbids another student from updating or deleting the item', async () => {
    const patchRes = await request(app)
      .patch(`/api/items/${createdItemId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Hijacked Title' });

    expect(patchRes.statusCode).toBe(403);

    const delRes = await request(app)
      .delete(`/api/items/${createdItemId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(delRes.statusCode).toBe(403);
  });

  it('allows the owner to update item and status, then delete it', async () => {
    const patchRes = await request(app)
      .patch(`/api/items/${createdItemId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ location: 'Main Library 3rd Floor' });

    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.data.item.location).toBe('Main Library 3rd Floor');

    const statusRes = await request(app)
      .patch(`/api/items/${createdItemId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'RECOVERED' });

    expect(statusRes.statusCode).toBe(200);
    expect(statusRes.body.data.item.status).toBe('RECOVERED');

    const deletedItemId = createdItemId;
    const delRes = await request(app)
      .delete(`/api/items/${createdItemId}`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(delRes.statusCode).toBe(200);
    expect(await PostLike.count({ where: { itemId: deletedItemId } })).toBe(0);
    expect(await PostView.count({ where: { itemId: deletedItemId } })).toBe(0);
    createdItemId = null;
  });
});
