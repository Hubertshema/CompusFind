'use strict';

const { randomUUID } = require('crypto');
const bcrypt = require('bcrypt');

module.exports = {
  async up(queryInterface) {
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@campusfind.edu';
    const existing = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE email = :email LIMIT 1`,
      {
        replacements: { email: adminEmail },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    if (existing.length > 0) return;

    const campuses = await queryInterface.sequelize.query(
      `SELECT id FROM campuses WHERE code = 'MAIN' LIMIT 1`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (campuses.length === 0) {
      throw new Error('Main campus must be seeded before creating admin user.');
    }

    const passwordHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || 'Admin@123456', 12);
    const now = new Date();

    await queryInterface.bulkInsert('users', [
      {
        id: randomUUID(),
        campus_id: campuses[0].id,
        full_name: 'CampusFind Administrator',
        email: adminEmail,
        password_hash: passwordHash,
        student_id_number: 'ADMIN-001',
        role: 'ADMIN',
        status: 'ACTIVE',
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@campusfind.edu';
    await queryInterface.bulkDelete('users', { email: adminEmail });
  },
};
