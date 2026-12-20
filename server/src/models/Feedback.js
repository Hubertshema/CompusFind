const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Feedback = sequelize.define(
    'Feedback',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      category: {
        type: DataTypes.ENUM(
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
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          min: 1,
          max: 5,
        },
      },
      title: {
        type: DataTypes.STRING(160),
        allowNull: false,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      improvementSuggestion: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      contactPermission: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: DataTypes.ENUM(
          'PENDING',
          'UNDER_REVIEW',
          'IN_PROGRESS',
          'RESOLVED',
          'REJECTED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      adminResponse: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'feedbacks',
      underscored: true,
      timestamps: true,
      indexes: [
        { fields: ['category'], name: 'feedbacks_category_idx' },
        { fields: ['status'], name: 'feedbacks_status_idx' },
        { fields: ['user_id'], name: 'feedbacks_user_id_idx' },
        { fields: ['created_at'], name: 'feedbacks_created_at_idx' },
      ],
    }
  );

  return Feedback;
};
