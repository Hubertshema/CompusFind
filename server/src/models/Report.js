const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Report = sequelize.define(
    'Report',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      reporterId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      campusId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      targetType: {
        type: DataTypes.ENUM('ITEM', 'USER', 'MESSAGE'),
        allowNull: false,
      },
      targetId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      reason: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      details: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('PENDING', 'REVIEWED', 'RESOLVED', 'DISMISSED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      reviewedBy: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      resolutionNote: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      reviewedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'reports',
      underscored: true,
      timestamps: true,
      indexes: [
        { fields: ['campus_id', 'status'] },
        { fields: ['reporter_id'] },
        { fields: ['target_type', 'target_id'] },
      ],
    }
  );

  return Report;
};
