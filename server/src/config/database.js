const path = require('path');
const { Sequelize } = require('sequelize');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const isProduction = process.env.NODE_ENV === 'production';
const databaseUrl = process.env.DATABASE_URL;
const migrationDatabaseEnvVariable = process.env.DATABASE_URL_UNPOOLED
  ? 'DATABASE_URL_UNPOOLED'
  : 'DATABASE_URL';

const baseOptions = {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? false : false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    underscored: true,
    timestamps: true,
  },
};

const cliConfig = {
  development: {
    use_env_variable: migrationDatabaseEnvVariable,
    ...baseOptions,
  },
  test: {
    use_env_variable: migrationDatabaseEnvVariable,
    ...baseOptions,
    logging: false,
  },
  production: {
    use_env_variable: migrationDatabaseEnvVariable,
    ...baseOptions,
    logging: false,
  },
};

const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, {
      ...baseOptions,
      logging: isProduction ? false : false,
    })
  : new Sequelize('campusfind', 'postgres', 'postgres', {
      host: 'localhost',
      ...baseOptions,
    });

const testConnection = async () => {
  await sequelize.authenticate();
  return true;
};

module.exports = {
  sequelize,
  testConnection,
  ...cliConfig,
};
