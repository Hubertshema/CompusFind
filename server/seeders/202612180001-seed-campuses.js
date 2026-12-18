'use strict';

const { randomUUID } = require('crypto');

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      `SELECT id FROM campuses WHERE code = 'MAIN' LIMIT 1`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (existing.length > 0) return;

    const now = new Date();
    await queryInterface.bulkInsert('campuses', [
      {
        id: randomUUID(),
        name: 'Main Campus',
        code: 'MAIN',
        domain: 'university.edu',
        location: 'Central University Grounds',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('campuses', { code: 'MAIN' });
  },
};
