const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ItemImage = sequelize.define(
    'ItemImage',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      itemId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      imageUrl: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      publicId: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      isPrimary: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: 'item_images',
      underscored: true,
      timestamps: true,
      indexes: [
        { fields: ['item_id'] },
        { unique: true, fields: ['public_id'] },
      ],
    }
  );

  return ItemImage;
};
