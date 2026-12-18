'use strict';

const { randomUUID } = require('crypto');

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', icon: 'laptop', description: 'Phones, laptops, chargers, headphones, and accessories' },
  { name: 'IDs & Cards', slug: 'ids-cards', icon: 'id-card', description: 'Student IDs, bank cards, transit cards, and badges' },
  { name: 'Keys', slug: 'keys', icon: 'key', description: 'Dorm keys, car keys, and keychains' },
  { name: 'Bags & Backpacks', slug: 'bags-backpacks', icon: 'backpack', description: 'Backpacks, tote bags, laptop sleeves, and wallets' },
  { name: 'Books & Stationery', slug: 'books-stationery', icon: 'book-open', description: 'Textbooks, notebooks, calculators, and pens' },
  { name: 'Clothing & Accessories', slug: 'clothing-accessories', icon: 'shirt', description: 'Jackets, glasses, watches, hats, and jewelry' },
  { name: 'Sports & Bottles', slug: 'sports-bottles', icon: 'trophy', description: 'Water bottles, umbrellas, and sports gear' },
  { name: 'Other', slug: 'other', icon: 'package', description: 'Miscellaneous lost or found items' },
];

module.exports = {
  async up(queryInterface) {
    const existing = await queryInterface.sequelize.query(
      `SELECT slug FROM categories`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const existingSlugs = new Set(existing.map((row) => row.slug));
    const now = new Date();

    const toInsert = CATEGORIES.filter((cat) => !existingSlugs.has(cat.slug)).map((cat) => ({
      id: randomUUID(),
      ...cat,
      is_active: true,
      created_at: now,
      updated_at: now,
    }));

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert('categories', toInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('categories', {
      slug: CATEGORIES.map((c) => c.slug),
    });
  },
};
