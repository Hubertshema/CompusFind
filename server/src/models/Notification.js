const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Notification = sequelize.define(
    'Notification',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM(
          'NEW_MESSAGE',
          'NEW_CLAIM',
          'CLAIM_APPROVED',
          'CLAIM_REJECTED',
          'POSSIBLE_MATCH',
          'ITEM_STATUS_CHANGED',
          'FEEDBACK_RESPONSE'
        ),
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      referenceType: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      referenceId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      isRead: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      readAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'notifications',
      underscored: true,
      timestamps: true,
      indexes: [
        { fields: ['user_id', 'is_read'] },
        { fields: ['user_id', 'created_at'] },
      ],
    }
  );

  return Notification;
};
