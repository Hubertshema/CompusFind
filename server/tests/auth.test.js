const path = require('path');

process.env.NODE_ENV = 'test';
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const request = require('supertest');
const express = require('express');
const app = require('../src/app');
const { sequelize, User } = require('../src/models');
const { authenticate, authorize } = require('../src/middleware/authMiddleware');

describe('Phase 1: Database, Authentication & Authorization', () => {
  const testEmail = `test.student.${Date.now()}@campusfind.edu`;
  const testPassword = 'TestPassword123!';
  let createdUserId;
  let authToken;

  afterAll(async () => {
    if (createdUserId) {
      await User.destroy({ where: { id: createdUserId }, force: true });
    }
    await sequelize.close();
  });

  describe('GET /api/health', () => {
    it('connects to Neon PostgreSQL and returns healthy status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.database).toBe('connected');
    });
  });

  describe('POST /api/auth/register', () => {
    it('registers a new student and never exposes passwordHash', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Test Student',
        email: testEmail,
        password: testPassword,
        studentIdNumber: 'STU-2026-001',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user.email).toBe(testEmail.toLowerCase());
      expect(res.body.data.user.role).toBe('STUDENT');
      expect(res.body.data.user.passwordHash).toBeUndefined();

      createdUserId = res.body.data.user.id;
      authToken = res.body.data.token;
    });

    it('rejects duplicate email registration with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Duplicate Student',
        email: testEmail,
        password: testPassword,
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid input with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'A',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in with valid credentials and returns JWT', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: testEmail,
        password: testPassword,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user.passwordHash).toBeUndefined();
      authToken = res.body.data.token;
    });

    it('rejects wrong password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: testEmail,
        password: 'WrongPassword999!',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me & Authorization', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
    });

    it('returns the authenticated student profile', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.id).toBe(createdUserId);
      expect(res.body.data.user.passwordHash).toBeUndefined();
    });

    it('blocks STUDENT from ADMIN-only routes with 403', async () => {
      const testApp = express();
      testApp.get('/admin-check', authenticate, authorize('ADMIN'), (_req, res) => {
        res.status(200).json({ ok: true });
      });

      const res = await request(testApp)
        .get('/admin-check')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('clears the auth cookie and returns 200', async () => {
      const res = await request(app).post('/api/auth/logout');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
