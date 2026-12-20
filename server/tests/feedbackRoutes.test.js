const path = require('path');

process.env.NODE_ENV = 'test';
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const bcrypt = require('bcrypt');
const request = require('supertest');
const app = require('../src/app');
const {
  sequelize,
  User,
  Campus,
  Feedback,
  Notification,
} = require('../src/models');

describe('Feedback routes and authorization', () => {
  const suffix = Date.now();
  const studentEmail = `feedback.student.${suffix}@campusfind.edu`;
  const otherEmail = `feedback.other.${suffix}@campusfind.edu`;
  const adminEmail = `feedback.admin.${suffix}@campusfind.edu`;
  const password = 'TestPassword123!';

  let studentToken;
  let studentId;
  let otherToken;
  let otherId;
  let adminToken;
  let adminId;
  const feedbackIds = [];

  beforeAll(async () => {
    const [studentResult, otherResult, campus] = await Promise.all([
      request(app).post('/api/auth/register').send({
        fullName: 'Feedback Student',
        email: studentEmail,
        password,
      }),
      request(app).post('/api/auth/register').send({
        fullName: 'Other Student',
        email: otherEmail,
        password,
      }),
      Campus.findOne({ where: { isActive: true } }),
    ]);

    studentToken = studentResult.body.data.token;
    studentId = studentResult.body.data.user.id;
    otherToken = otherResult.body.data.token;
    otherId = otherResult.body.data.user.id;

    const passwordHash = await bcrypt.hash(password, 10);
    const admin = await User.create({
      campusId: campus.id,
      fullName: 'Feedback Admin',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
    });
    adminId = admin.id;

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password,
    });
    adminToken = adminLogin.body.data.token;
  });

  afterAll(async () => {
    if (feedbackIds.length) {
      await Feedback.destroy({ where: { id: feedbackIds }, force: true });
    }
    if (studentId) await User.destroy({ where: { id: studentId }, force: true });
    if (otherId) await User.destroy({ where: { id: otherId }, force: true });
    if (adminId) await User.destroy({ where: { id: adminId }, force: true });
    await sequelize.close();
  });

  it('allows anonymous feedback and saves student ownership from verified authentication', async () => {
    const studentResult = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        category: 'GENERAL_FEEDBACK',
        rating: 5,
        title: 'Search should be easier',
        message: 'Please make it easier to find reports by location.',
        userId: '00000000-0000-4000-8000-000000000001',
      });

    expect(studentResult.statusCode).toBe(201);
    expect(studentResult.body.data.feedback.userId).toBe(studentId);
    feedbackIds.push(studentResult.body.data.feedback.id);

    const anonymousResult = await request(app).post('/api/feedback').send({
      category: 'BUG_REPORT',
      title: 'Anonymous layout issue',
      message: 'The page title wraps on a narrow phone screen.',
    });

    expect(anonymousResult.statusCode).toBe(201);
    expect(anonymousResult.body.data.feedback.userId).toBeNull();
    feedbackIds.push(anonymousResult.body.data.feedback.id);

    const featureResult = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        category: 'FEATURE_REQUEST',
        rating: 4,
        title: 'Add saved searches',
        message: 'It would be useful to save searches for common campus locations.',
      });
    expect(featureResult.statusCode).toBe(201);
    expect(featureResult.body.data.feedback.category).toBe('FEATURE_REQUEST');
    expect(featureResult.body.data.feedback.rating).toBe(4);
    feedbackIds.push(featureResult.body.data.feedback.id);
  });

  it('allows an owner to view and edit their pending feedback but hides it from other users', async () => {
    const feedbackId = feedbackIds[0];
    const ownerView = await request(app)
      .get(`/api/feedback/${feedbackId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(ownerView.statusCode).toBe(200);
    expect(ownerView.body.data.feedback.message).toContain('location');

    const otherView = await request(app)
      .get(`/api/feedback/${feedbackId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(otherView.statusCode).toBe(404);

    const otherUpdate = await request(app)
      .put(`/api/feedback/${feedbackId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Changed by another user' });
    expect(otherUpdate.statusCode).toBe(404);

    const ownerUpdate = await request(app)
      .put(`/api/feedback/${feedbackId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Search should be easier to use' });
    expect(ownerUpdate.statusCode).toBe(200);
    expect(ownerUpdate.body.data.feedback.title).toBe('Search should be easier to use');
  });

  it('shows only the current user’s history and requires authentication for private history', async () => {
    const history = await request(app)
      .get('/api/feedback/my-feedback')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(history.statusCode).toBe(200);
    expect(history.body.data.feedback.map((feedback) => feedback.id)).toContain(feedbackIds[0]);
    expect(history.body.data.feedback.map((feedback) => feedback.id)).toContain(feedbackIds[2]);
    expect(history.body.data.feedback.map((feedback) => feedback.id)).not.toContain(feedbackIds[1]);

    const anonymousHistory = await request(app).get('/api/feedback/my-feedback');
    expect(anonymousHistory.statusCode).toBe(401);
  });

  it('lets an owner delete their own pending feedback', async () => {
    const submission = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        category: 'OTHER',
        title: 'Temporary feedback',
        message: 'This pending submission will be deleted by its owner.',
      });
    const feedbackId = submission.body.data.feedback.id;
    feedbackIds.push(feedbackId);

    const deletion = await request(app)
      .delete(`/api/feedback/${feedbackId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(deletion.statusCode).toBe(200);
    feedbackIds.splice(feedbackIds.indexOf(feedbackId), 1);
  });

  it('blocks students from admin endpoints and supports admin filters and details', async () => {
    const unauthenticated = await request(app).get('/api/admin/feedback');
    expect(unauthenticated.statusCode).toBe(401);

    const forbidden = await request(app)
      .get('/api/admin/feedback')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(forbidden.statusCode).toBe(403);

    const filtered = await request(app)
      .get('/api/admin/feedback')
      .query({ category: 'GENERAL_FEEDBACK', rating: 5, search: 'Search', sort: 'newest' })
      .set('Authorization', `Bearer ${adminToken}`);
    expect(filtered.statusCode).toBe(200);
    expect(filtered.body.data.feedback.some((feedback) => feedback.id === feedbackIds[0])).toBe(
      true
    );
    expect(filtered.body.data.feedback[0].user.email).toBeUndefined();

    const detail = await request(app)
      .get(`/api/admin/feedback/${feedbackIds[0]}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(detail.statusCode).toBe(200);
    expect(detail.body.data.feedback.message).toContain('location');
    expect(detail.body.data.feedback.user.email).toBeUndefined();
  });

  it('updates status, responds with an owner notification, and enforces pending-only edits', async () => {
    const feedbackId = feedbackIds[0];
    const statusResult = await request(app)
      .patch(`/api/admin/feedback/${feedbackId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'UNDER_REVIEW' });
    expect(statusResult.statusCode).toBe(200);
    expect(statusResult.body.data.feedback.status).toBe('UNDER_REVIEW');

    const ownerEdit = await request(app)
      .put(`/api/feedback/${feedbackId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Attempt to edit reviewed feedback' });
    expect(ownerEdit.statusCode).toBe(409);

    const ownerDelete = await request(app)
      .delete(`/api/feedback/${feedbackId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(ownerDelete.statusCode).toBe(409);

    const responseResult = await request(app)
      .patch(`/api/admin/feedback/${feedbackId}/response`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ adminResponse: 'Thank you. We are reviewing this suggestion.' });
    expect(responseResult.statusCode).toBe(200);

    const notification = await Notification.findOne({
      where: {
        userId: studentId,
        type: 'FEEDBACK_RESPONSE',
        referenceId: feedbackId,
      },
    });
    expect(notification).not.toBeNull();

    const ownerDetail = await request(app)
      .get(`/api/feedback/${feedbackId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(ownerDetail.body.data.feedback.adminResponse).toContain('reviewing');
  });

  it('returns real analytics and lets admins delete feedback', async () => {
    const statistics = await request(app)
      .get('/api/admin/feedback/statistics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(statistics.statusCode).toBe(200);
    expect(statistics.body.data.statistics.totalFeedback).toBeGreaterThanOrEqual(2);
    expect(statistics.body.data.statistics.ratingDistribution).toHaveLength(5);
    expect(Array.isArray(statistics.body.data.statistics.feedbackByCategory)).toBe(true);
    expect(
      statistics.body.data.statistics.ratingDistribution.find((row) => row.rating === 5).count
    ).toBeGreaterThanOrEqual(1);
    expect(
      statistics.body.data.statistics.ratingDistribution.find((row) => row.rating === 4).count
    ).toBeGreaterThanOrEqual(1);
    expect(
      statistics.body.data.statistics.feedbackByCategory.find(
        (row) => row.category === 'FEATURE_REQUEST'
      ).count
    ).toBeGreaterThanOrEqual(1);

    const deleteResult = await request(app)
      .delete(`/api/admin/feedback/${feedbackIds[1]}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteResult.statusCode).toBe(200);
    feedbackIds.splice(1, 1);
  });
});
