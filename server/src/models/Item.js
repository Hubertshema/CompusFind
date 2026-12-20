const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Item = sequelize.define(
    'Item',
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
      campusId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      categoryId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM('LOST', 'FOUND'),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('OPEN', 'CLAIMED', 'RECOVERED', 'RETURNED', 'CLOSED'),
        allowNull: false,
        defaultValue: 'OPEN',
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      location: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      itemDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      viewCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: 'items',
      underscored: true,
      timestamps: true,
      indexes: [
        { fields: ['campus_id', 'type', 'status'] },
        { fields: ['category_id'] },
        { fields: ['user_id'] },
        { fields: ['item_date'] },
        { fields: ['created_at'] },
      ],
    }
  );

  return Item;
};
