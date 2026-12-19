'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'google_id', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'auth_provider', {
      type: Sequelize.ENUM('EMAIL', 'GOOGLE'),
      allowNull: false,
      defaultValue: 'EMAIL',
    });
    await queryInterface.addIndex('users', ['google_id']);
    await queryInterface.addIndex('users', ['auth_provider']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('users', ['google_id']);
    await queryInterface.removeIndex('users', ['auth_provider']);
    await queryInterface.removeColumn('users', 'auth_provider');
    await queryInterface.removeColumn('users', 'google_id');
  },
};
