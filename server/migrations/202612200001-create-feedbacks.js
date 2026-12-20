'use strict';

const notificationTypes = [
  'NEW_MESSAGE',
  'NEW_CLAIM',
  'CLAIM_APPROVED',
  'CLAIM_REJECTED',
  'POSSIBLE_MATCH',
  'ITEM_STATUS_CHANGED',
];

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      'ALTER TYPE "enum_notifications_type" ADD VALUE IF NOT EXISTS \'FEEDBACK_RESPONSE\''
    );

    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'feedbacks',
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
            onDelete: 'SET NULL',
          },
          category: {
            type: Sequelize.ENUM(
              'GENERAL_FEEDBACK',
              'SYSTEM_IMPROVEMENT',
              'BUG_REPORT',
              'FEATURE_REQUEST',
              'USER_EXPERIENCE',
              'PERFORMANCE_ISSUE',
              'SECURITY_CONCERN',
              'OTHER'
            ),
            allowNull: false,
          },
          rating: {
            type: Sequelize.INTEGER,
            allowNull: true,
          },
          title: {
            type: Sequelize.STRING(160),
            allowNull: false,
          },
          message: {
            type: Sequelize.TEXT,
            allowNull: false,
          },
          improvement_suggestion: {
            type: Sequelize.TEXT,
            allowNull: true,
          },
          contact_permission: {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: false,
          },
          status: {
            type: Sequelize.ENUM(
              'PENDING',
              'UNDER_REVIEW',
              'IN_PROGRESS',
              'RESOLVED',
              'REJECTED'
            ),
            allowNull: false,
            defaultValue: 'PENDING',
          },
          admin_response: {
            type: Sequelize.TEXT,
            allowNull: true,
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

      await queryInterface.addConstraint('feedbacks', {
        fields: ['rating'],
        type: 'check',
        name: 'feedbacks_rating_range_check',
        where: Sequelize.literal('"rating" IS NULL OR ("rating" >= 1 AND "rating" <= 5)'),
        transaction,
      });

      await queryInterface.addIndex('feedbacks', ['category'], {
        name: 'feedbacks_category_idx',
        transaction,
      });
      await queryInterface.addIndex('feedbacks', ['status'], {
        name: 'feedbacks_status_idx',
        transaction,
      });
      await queryInterface.addIndex('feedbacks', ['user_id'], {
        name: 'feedbacks_user_id_idx',
        transaction,
      });
      await queryInterface.addIndex('feedbacks', ['created_at'], {
        name: 'feedbacks_created_at_idx',
        transaction,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable('feedbacks', { transaction });
      await queryInterface.sequelize.query(
        'DROP TYPE IF EXISTS "enum_feedbacks_category"',
        { transaction }
      );
      await queryInterface.sequelize.query(
        'DROP TYPE IF EXISTS "enum_feedbacks_status"',
        { transaction }
      );
      await queryInterface.sequelize.query(
        'DELETE FROM "notifications" WHERE "type" = \'FEEDBACK_RESPONSE\'',
        { transaction }
      );
      await queryInterface.sequelize.query(
        'ALTER TYPE "enum_notifications_type" RENAME TO "enum_notifications_type_with_feedback"',
        { transaction }
      );
      await queryInterface.sequelize.query(
        `CREATE TYPE "enum_notifications_type" AS ENUM (${notificationTypes
          .map((type) => `'${type}'`)
          .join(', ')})`,
        { transaction }
      );
      await queryInterface.sequelize.query(
        'ALTER TABLE "notifications" ALTER COLUMN "type" TYPE "enum_notifications_type" USING "type"::text::"enum_notifications_type"',
        { transaction }
      );
      await queryInterface.sequelize.query(
        'DROP TYPE "enum_notifications_type_with_feedback"',
        { transaction }
      );
    });
  },
};
