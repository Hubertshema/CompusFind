const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Conversation = sequelize.define(
    'Conversation',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      itemId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      campusId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      lastMessageAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'conversations',
      underscored: true,
      timestamps: true,
      indexes: [
        { fields: ['item_id'] },
        { fields: ['campus_id'] },
        { fields: ['last_message_at'] },
      ],
    }
  );

  return Conversation;
};
