'use strict';

const { randomUUID } = require('crypto');
const bcrypt = require('bcrypt');

const SAMPLE_STUDENTS = [
  {
    full_name: 'Alice Uwimana',
    email: 'alice.uwimana@campusfind.edu',
    student_id_number: 'STU-2026-101',
    phone: '+250788100101',
  },
  {
    full_name: 'Brian Mugisha',
    email: 'brian.mugisha@campusfind.edu',
    student_id_number: 'STU-2026-102',
    phone: '+250788100102',
  },
  {
    full_name: 'Claire Niyonsenga',
    email: 'claire.niyonsenga@campusfind.edu',
    student_id_number: 'STU-2026-103',
    phone: '+250788100103',
  },
];

module.exports = {
  async up(queryInterface) {
    if (process.env.NODE_ENV !== 'development') return;

    const sampleUsersPassword = process.env.SEED_SAMPLE_USERS_PASSWORD;
    if (!sampleUsersPassword || !sampleUsersPassword.trim()) {
      throw new Error('SEED_SAMPLE_USERS_PASSWORD must be explicitly configured.');
    }

    const campuses = await queryInterface.sequelize.query(
      `SELECT id FROM campuses WHERE code = 'MAIN' LIMIT 1`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (campuses.length === 0) {
      throw new Error('Main campus must be seeded before creating sample users.');
    }

    const existing = await queryInterface.sequelize.query(
      `SELECT email FROM users WHERE email IN (:emails)`,
      {
        replacements: { emails: SAMPLE_STUDENTS.map((s) => s.email) },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    const existingEmails = new Set(existing.map((row) => row.email));
    const passwordHash = await bcrypt.hash(sampleUsersPassword, 12);
    const now = new Date();

    const toInsert = SAMPLE_STUDENTS.filter((s) => !existingEmails.has(s.email)).map((s) => ({
      id: randomUUID(),
      campus_id: campuses[0].id,
      full_name: s.full_name,
      email: s.email,
      password_hash: passwordHash,
      student_id_number: s.student_id_number,
      phone: s.phone,
      role: 'STUDENT',
      status: 'ACTIVE',
      created_at: now,
      updated_at: now,
    }));

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert('users', toInsert);
    }
  },

  async down(queryInterface) {
    if (process.env.NODE_ENV !== 'development') return;

    await queryInterface.bulkDelete('users', {
      email: SAMPLE_STUDENTS.map((s) => s.email),
    });
  },
};
