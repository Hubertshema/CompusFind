'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        'items',
        'view_count',
        {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        { transaction }
      );

      await queryInterface.createTable(
        'post_likes',
        {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true,
            allowNull: false,
          },
          user_id: {
            type: Sequelize.UUID,
            allowNull: false,
            references: { model: 'users', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          item_id: {
            type: Sequelize.UUID,
            allowNull: false,
            references: { model: 'items', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          created_at: {
            type: Sequelize.DATE,
            allowNull: false,
          },
          updated_at: {
            type: Sequelize.DATE,
            allowNull: false,
          },
        },
        { transaction }
      );
      await queryInterface.addIndex('post_likes', ['user_id', 'item_id'], {
        unique: true,
        name: 'post_likes_user_item_unique',
        transaction,
      });
      await queryInterface.addIndex('post_likes', ['item_id'], {
        name: 'post_likes_item_id_idx',
        transaction,
      });

      await queryInterface.createTable(
        'post_views',
        {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true,
            allowNull: false,
          },
          user_id: {
            type: Sequelize.UUID,
            allowNull: true,
            references: { model: 'users', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          item_id: {
            type: Sequelize.UUID,
            allowNull: false,
            references: { model: 'items', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          visitor_key_hash: {
            type: Sequelize.STRING(64),
            allowNull: true,
          },
          created_at: {
            type: Sequelize.DATE,
            allowNull: false,
          },
        },
        { transaction }
      );
      await queryInterface.addIndex('post_views', ['user_id', 'item_id'], {
        unique: true,
        name: 'post_views_user_item_unique',
        transaction,
      });
      await queryInterface.addIndex('post_views', ['item_id', 'visitor_key_hash'], {
        unique: true,
        name: 'post_views_visitor_item_unique',
        transaction,
      });
      await queryInterface.addIndex('post_views', ['item_id'], {
        name: 'post_views_item_id_idx',
        transaction,
      });
      await queryInterface.addConstraint('post_views', {
        fields: ['user_id', 'visitor_key_hash'],
        type: 'check',
        name: 'post_views_one_viewer_identity',
        where: Sequelize.literal(
          '(("user_id" IS NOT NULL AND "visitor_key_hash" IS NULL) OR ("user_id" IS NULL AND "visitor_key_hash" IS NOT NULL))'
        ),
        transaction,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable('post_views', { transaction });
      await queryInterface.dropTable('post_likes', { transaction });
      await queryInterface.removeColumn('items', 'view_count', { transaction });
    });
  },
};
