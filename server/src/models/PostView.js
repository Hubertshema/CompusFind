const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'PostView',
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
      itemId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      visitorKeyHash: {
        type: DataTypes.STRING(64),
        allowNull: true,
      },
    },
    {
      tableName: 'post_views',
      underscored: true,
      timestamps: true,
      updatedAt: false,
      indexes: [
        { unique: true, fields: ['user_id', 'item_id'] },
        { unique: true, fields: ['item_id', 'visitor_key_hash'] },
        { fields: ['item_id'] },
      ],
    }
  );
