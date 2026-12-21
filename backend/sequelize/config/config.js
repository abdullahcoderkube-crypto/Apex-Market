const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const sslOptions = {
  require: true,
  rejectUnauthorized: false,
};

const databaseUrl = process.env.DATABASE_URL?.trim();

const localConfig = {
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  dialect: 'postgres',
};

module.exports = {
  development: databaseUrl
    ? {
        use_env_variable: 'DATABASE_URL',
        dialect: 'postgres',
        dialectOptions: { ssl: sslOptions },
      }
    : localConfig,

  test: {
    ...localConfig,
  },

  production: databaseUrl
    ? {
        use_env_variable: 'DATABASE_URL',
        dialect: 'postgres',
        dialectOptions: { ssl: sslOptions },
      }
    : {
        ...localConfig,
        dialectOptions: { ssl: sslOptions },
      },
};
