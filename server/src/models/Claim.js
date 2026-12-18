const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Claim = sequelize.define(
    'Claim',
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
      claimantId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      reviewerId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      verificationDetails: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      reviewNote: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      reviewedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'claims',
      underscored: true,
      timestamps: true,
      indexes: [
        { fields: ['item_id'] },
        { fields: ['claimant_id'] },
        { fields: ['status'] },
        { fields: ['item_id', 'claimant_id'] },
      ],
    }
  );

  return Claim;
};
