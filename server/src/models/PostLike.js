const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'PostLike',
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
      itemId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: 'post_likes',
      underscored: true,
      timestamps: true,
      indexes: [
        { unique: true, fields: ['user_id', 'item_id'] },
        { fields: ['item_id'] },
      ],
    }
  );
