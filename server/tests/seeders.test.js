const adminSeeder = require('../seeders/202612180003-seed-admin-user');
const sampleUsersSeeder = require('../seeders/202612180004-seed-sample-users');
const sampleDataSeeder = require('../seeders/202612180005-seed-sample-data');
const bcrypt = require('bcrypt');

describe('database seeders', () => {
  const seedVariables = [
    'NODE_ENV',
    'SEED_ADMIN_EMAIL',
    'SEED_ADMIN_PASSWORD',
    'SEED_SAMPLE_USERS_PASSWORD',
  ];
  let originalEnvironment;

  beforeEach(() => {
    originalEnvironment = Object.fromEntries(
      seedVariables.map((key) => [key, process.env[key]])
    );
    seedVariables.forEach((key) => delete process.env[key]);
  });

  afterEach(() => {
    seedVariables.forEach((key) => {
      if (originalEnvironment[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnvironment[key];
      }
    });
  });

  it('requires explicit admin credentials and does not access the database without them', async () => {
    const queryInterface = {
      sequelize: { query: jest.fn() },
    };

    await expect(adminSeeder.up(queryInterface)).rejects.toThrow(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be explicitly configured.'
    );
    expect(queryInterface.sequelize.query).not.toHaveBeenCalled();
  });

  it('hashes the explicitly configured admin password', async () => {
    process.env.SEED_ADMIN_EMAIL = 'admin@example.test';
    process.env.SEED_ADMIN_PASSWORD = 'a-unique-admin-secret';
    const queryInterface = {
      sequelize: {
        QueryTypes: { SELECT: 'SELECT' },
        query: jest.fn()
          .mockResolvedValueOnce([])
          .mockResolvedValueOnce([{ id: 'main-campus' }]),
      },
      bulkInsert: jest.fn().mockResolvedValue(undefined),
    };

    await adminSeeder.up(queryInterface);

    const [, users] = queryInterface.bulkInsert.mock.calls[0];
    expect(users[0].email).toBe('admin@example.test');
    expect(users[0].password_hash).not.toBe('a-unique-admin-secret');
    await expect(bcrypt.compare('a-unique-admin-secret', users[0].password_hash)).resolves.toBe(true);
  });

  it('requires an explicit sample password outside production', async () => {
    process.env.NODE_ENV = 'development';

    await expect(sampleUsersSeeder.up({})).rejects.toThrow(
      'SEED_SAMPLE_USERS_PASSWORD must be explicitly configured.'
    );
  });

  it('does not seed sample users or sample content in production', async () => {
    process.env.NODE_ENV = 'production';
    const queryInterface = {
      sequelize: { query: jest.fn() },
      bulkDelete: jest.fn(),
    };

    await expect(sampleUsersSeeder.up(queryInterface)).resolves.toBeUndefined();
    await expect(sampleDataSeeder.up(queryInterface)).resolves.toBeUndefined();
    await expect(sampleUsersSeeder.down(queryInterface)).resolves.toBeUndefined();
    await expect(sampleDataSeeder.down(queryInterface)).resolves.toBeUndefined();
    expect(queryInterface.sequelize.query).not.toHaveBeenCalled();
    expect(queryInterface.bulkDelete).not.toHaveBeenCalled();
  });
});
