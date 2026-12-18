const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ConversationParticipant = sequelize.define(
    'ConversationParticipant',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      conversationId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      lastReadAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'conversation_participants',
      underscored: true,
      timestamps: true,
      indexes: [
        { unique: true, fields: ['conversation_id', 'user_id'] },
        { fields: ['user_id'] },
      ],
    }
  );

  return ConversationParticipant;
};
