const path = require('path');

process.env.NODE_ENV = 'test';
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const request = require('supertest');
const app = require('../src/app');
const { sequelize, User, Item, Conversation } = require('../src/models');

describe('Phase 3: Messaging, Claims, Matching & Notifications', () => {
  const finderEmail = `finder.${Date.now()}@campusfind.edu`;
  const claimantEmail = `claimant.${Date.now()}@campusfind.edu`;
  const outsiderEmail = `outsider.${Date.now()}@campusfind.edu`;
  const password = 'TestPassword123!';

  let finderToken;
  let finderId;
  let claimantToken;
  let claimantId;
  let outsiderToken;
  let outsiderId;
  let categoryId;
  let foundItemId;
  let lostItemId;
  let conversationId;
  let claimId;

  beforeAll(async () => {
    const [finderRes, claimantRes, outsiderRes, catRes] = await Promise.all([
      request(app).post('/api/auth/register').send({
        fullName: 'Finder Student',
        email: finderEmail,
        password,
      }),
      request(app).post('/api/auth/register').send({
        fullName: 'Claimant Student',
        email: claimantEmail,
        password,
      }),
      request(app).post('/api/auth/register').send({
        fullName: 'Outsider Student',
        email: outsiderEmail,
        password,
      }),
      request(app).get('/api/categories'),
    ]);

    finderToken = finderRes.body.data.token;
    finderId = finderRes.body.data.user.id;
    claimantToken = claimantRes.body.data.token;
    claimantId = claimantRes.body.data.user.id;
    outsiderToken = outsiderRes.body.data.token;
    outsiderId = outsiderRes.body.data.user.id;
    categoryId = catRes.body.data.categories[0].id;

    const foundRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${finderToken}`)
      .send({
        type: 'FOUND',
        title: 'Silver MacBook Air',
        description: 'Found a silver MacBook Air with sticker near the science library desk',
        categoryId,
        location: 'Science Library',
        itemDate: '2026-12-18',
      });
    foundItemId = foundRes.body.data.item.id;

    const lostRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({
        type: 'LOST',
        title: 'MacBook Air Silver',
        description: 'Lost my silver MacBook Air in the science library',
        categoryId,
        location: 'Science Library',
        itemDate: '2026-12-18',
      });
    lostItemId = lostRes.body.data.item.id;
  });

  afterAll(async () => {
    if (conversationId) {
      await Conversation.destroy({ where: { id: conversationId }, force: true });
    }
    for (const id of [foundItemId, lostItemId]) {
      if (id) await Item.destroy({ where: { id }, force: true });
    }
    for (const id of [finderId, claimantId, outsiderId]) {
      if (id) await User.destroy({ where: { id }, force: true });
    }
    await sequelize.close();
  });

  describe('Rule-based Item Matching', () => {
    it('suggests possible matching items between LOST and FOUND reports', async () => {
      const res = await request(app).get(`/api/items/${lostItemId}/matches`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.matches.some((m) => m.item.id === foundItemId)).toBe(true);
    });
  });

  describe('Ownership Claims & Verification', () => {
    it('prevents item owner from claiming their own item', async () => {
      const res = await request(app)
        .post('/api/claims')
        .set('Authorization', `Bearer ${finderToken}`)
        .send({
          itemId: foundItemId,
          description: 'Trying to claim my own found report',
          verificationDetails: 'Serial number ABC123',
        });

      expect(res.statusCode).toBe(400);
    });

    it('allows claimant to submit a claim and hides it from outsiders', async () => {
      const submitRes = await request(app)
        .post('/api/claims')
        .set('Authorization', `Bearer ${claimantToken}`)
        .send({
          itemId: foundItemId,
          description: 'This is my MacBook Air that I left at the science library',
          verificationDetails: 'Wallpaper is a blue mountain and sticker says CS2026',
        });

      expect(submitRes.statusCode).toBe(201);
      expect(submitRes.body.data.claim.status).toBe('PENDING');
      claimId = submitRes.body.data.claim.id;

      const outsiderView = await request(app)
        .get(`/api/claims/item/${foundItemId}`)
        .set('Authorization', `Bearer ${outsiderToken}`);
      expect(outsiderView.statusCode).toBe(403);

      const ownerView = await request(app)
        .get(`/api/claims/item/${foundItemId}`)
        .set('Authorization', `Bearer ${finderToken}`);
      expect(ownerView.statusCode).toBe(200);
      expect(ownerView.body.data.claims.length).toBe(1);
    });

    it('forbids outsider from reviewing a claim and allows finder to approve it', async () => {
      const outsiderReview = await request(app)
        .patch(`/api/claims/${claimId}/review`)
        .set('Authorization', `Bearer ${outsiderToken}`)
        .send({ status: 'APPROVED' });
      expect(outsiderReview.statusCode).toBe(403);

      const approveRes = await request(app)
        .patch(`/api/claims/${claimId}/review`)
        .set('Authorization', `Bearer ${finderToken}`)
        .send({ status: 'APPROVED', reviewNote: 'Verified wallpaper and sticker' });

      expect(approveRes.statusCode).toBe(200);
      expect(approveRes.body.data.claim.status).toBe('APPROVED');
      expect(approveRes.body.data.claim.item.status).toBe('CLAIMED');
    });
  });

  describe('Private Messaging & Access Control', () => {
    it('creates a conversation, sends messages, and blocks unauthorized outsiders', async () => {
      const convRes = await request(app)
        .post('/api/conversations')
        .set('Authorization', `Bearer ${claimantToken}`)
        .send({ recipientId: finderId, itemId: foundItemId });

      expect(convRes.statusCode).toBe(200);
      conversationId = convRes.body.data.conversation.id;

      const msgRes = await request(app)
        .post(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${claimantToken}`)
        .send({ content: 'Hi! Can we meet at the library desk at 2pm?' });

      expect(msgRes.statusCode).toBe(201);
      expect(msgRes.body.data.message.content).toContain('library desk');

      const outsiderRead = await request(app)
        .get(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${outsiderToken}`);
      expect(outsiderRead.statusCode).toBe(403);

      const finderList = await request(app)
        .get('/api/conversations')
        .set('Authorization', `Bearer ${finderToken}`);
      expect(finderList.statusCode).toBe(200);
      expect(finderList.body.data.conversations[0].unreadCount).toBeGreaterThanOrEqual(1);

      const finderRead = await request(app)
        .get(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${finderToken}`);
      expect(finderRead.statusCode).toBe(200);
      expect(finderRead.body.data.messages.length).toBe(1);
    });
  });

  describe('Notifications', () => {
    it('lists notifications and marks them as read', async () => {
      const listRes = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${claimantToken}`);

      expect(listRes.statusCode).toBe(200);
      expect(listRes.body.data.notifications.length).toBeGreaterThanOrEqual(1);

      const markAllRes = await request(app)
        .patch('/api/notifications/read-all')
        .set('Authorization', `Bearer ${claimantToken}`);

      expect(markAllRes.statusCode).toBe(200);
      expect(markAllRes.body.success).toBe(true);
    });
  });
});
