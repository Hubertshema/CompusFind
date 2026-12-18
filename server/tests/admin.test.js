const path = require('path');

process.env.NODE_ENV = 'test';
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const bcrypt = require('bcrypt');
const request = require('supertest');
const app = require('../src/app');
const { sequelize, User, Campus, Category, Report } = require('../src/models');

describe('Phase 4: Admin Dashboard, Moderation & RBAC', () => {
  const studentEmail = `admin.test.student.${Date.now()}@campusfind.edu`;
  const adminEmail = `admin.test.user.${Date.now()}@campusfind.edu`;
  const password = 'TestPassword123!';

  let studentToken;
  let studentId;
  let adminToken;
  let adminId;
  let createdCategoryId;
  let createdCampusId;
  let createdReportId;

  beforeAll(async () => {
    const studentRes = await request(app).post('/api/auth/register').send({
      fullName: 'Regular Student',
      email: studentEmail,
      password,
    });
    studentToken = studentRes.body.data.token;
    studentId = studentRes.body.data.user.id;

    const mainCampus = await Campus.findOne({ where: { isActive: true } });
    const passwordHash = await bcrypt.hash(password, 10);
    const adminUser = await User.create({
      campusId: mainCampus.id,
      fullName: 'Test Admin',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
    });
    adminId = adminUser.id;

    const adminLoginRes = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password,
    });
    adminToken = adminLoginRes.body.data.token;
  });

  afterAll(async () => {
    if (createdReportId) await Report.destroy({ where: { id: createdReportId }, force: true });
    if (createdCategoryId) await Category.destroy({ where: { id: createdCategoryId }, force: true });
    if (studentId) await User.destroy({ where: { id: studentId }, force: true });
    if (adminId) await User.destroy({ where: { id: adminId }, force: true });
    if (createdCampusId) await Campus.destroy({ where: { id: createdCampusId }, force: true });
    await sequelize.close();
  });

  it('blocks non-admin students from admin endpoints with 403', async () => {
    const endpoints = [
      '/api/admin/stats',
      '/api/admin/users',
      '/api/admin/reports',
      '/api/admin/categories',
      '/api/admin/campuses',
    ];

    for (const url of endpoints) {
      const res = await request(app)
        .get(url)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(res.statusCode).toBe(403);
    }
  });

  it('returns real database statistics for admin dashboard', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.data.stats.totalStudents).toBe('number');
    expect(typeof res.body.data.stats.openReports).toBe('number');
    expect(Array.isArray(res.body.data.recentActivities)).toBe(true);
  });

  it('allows admin to suspend and reactivate a student account', async () => {
    const suspendRes = await request(app)
      .patch(`/api/admin/users/${studentId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SUSPENDED' });

    expect(suspendRes.statusCode).toBe(200);
    expect(suspendRes.body.data.user.status).toBe('SUSPENDED');

    const blockedLogin = await request(app).post('/api/auth/login').send({
      email: studentEmail,
      password,
    });
    expect(blockedLogin.statusCode).toBe(403);

    const reactivateRes = await request(app)
      .patch(`/api/admin/users/${studentId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ACTIVE' });

    expect(reactivateRes.statusCode).toBe(200);
    expect(reactivateRes.body.data.user.status).toBe('ACTIVE');
  });

  it('allows admin to create and update categories and campuses', async () => {
    const catRes = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: `Test Category ${Date.now()}` });

    expect(catRes.statusCode).toBe(201);
    createdCategoryId = catRes.body.data.category.id;

    const campusRes = await request(app)
      .post('/api/admin/campuses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'North Campus Test',
        code: `N${Date.now().toString().slice(-6)}`,
        location: 'North District',
      });

    expect(campusRes.statusCode).toBe(201);
    createdCampusId = campusRes.body.data.campus.id;
  });

  it('allows students to submit moderation reports and admin to review them', async () => {
    const submitRes = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        targetType: 'USER',
        targetId: studentId,
        reason: 'Spam behavior',
        details: 'Testing moderation report workflow',
      });

    expect(submitRes.statusCode).toBe(201);
    createdReportId = submitRes.body.data.report.id;

    const reviewRes = await request(app)
      .patch(`/api/admin/reports/${createdReportId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'RESOLVED', resolutionNote: 'Reviewed and resolved' });

    expect(reviewRes.statusCode).toBe(200);
    expect(reviewRes.body.data.report.status).toBe('RESOLVED');
  });
});
