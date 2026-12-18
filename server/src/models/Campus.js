const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Campus = sequelize.define(
    'Campus',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true,
      },
      domain: {
        type: DataTypes.STRING(120),
        allowNull: true,
      },
      location: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'campuses',
      underscored: true,
      timestamps: true,
      indexes: [
        { unique: true, fields: ['code'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return Campus;
};
