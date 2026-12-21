'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS pg_trgm;');
    await queryInterface.sequelize.query(
      'CREATE INDEX IF NOT EXISTS items_title_trgm_idx ON items USING GIN (title gin_trgm_ops);'
    );
    await queryInterface.sequelize.query(
      'CREATE INDEX IF NOT EXISTS items_description_trgm_idx ON items USING GIN (description gin_trgm_ops);'
    );
    await queryInterface.sequelize.query(
      'CREATE INDEX IF NOT EXISTS items_location_trgm_idx ON items USING GIN (location gin_trgm_ops);'
    );
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS items_location_trgm_idx;');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS items_description_trgm_idx;');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS items_title_trgm_idx;');
  },
};
