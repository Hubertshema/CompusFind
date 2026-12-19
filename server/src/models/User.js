const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      campusId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      fullName: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      studentIdNumber: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      avatarUrl: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      avatarPublicId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      role: {
        type: DataTypes.ENUM('STUDENT', 'ADMIN'),
        allowNull: false,
        defaultValue: 'STUDENT',
      },
      status: {
        type: DataTypes.ENUM('ACTIVE', 'SUSPENDED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
      lastLoginAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      passwordResetToken: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      passwordResetExpires: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      googleId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      authProvider: {
        type: DataTypes.ENUM('EMAIL', 'GOOGLE'),
        allowNull: false,
        defaultValue: 'EMAIL',
      },
    },
    {
      tableName: 'users',
      underscored: true,
      timestamps: true,
      indexes: [
        { unique: true, fields: ['email'] },
        { fields: ['campus_id'] },
        { fields: ['role'] },
        { fields: ['status'] },
      ],
    }
  );

  User.prototype.toSafeJSON = function toSafeJSON() {
    const values = this.get({ plain: true });
    delete values.passwordHash;
    delete values.passwordResetToken;
    delete values.passwordResetExpires;
    return values;
  };

  return User;
};
