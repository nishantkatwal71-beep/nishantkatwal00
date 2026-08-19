const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const storagePath = process.env.DB_STORAGE || path.join(__dirname, '..', 'data', 'todo.sqlite');

// Sequelize is used as the ORM layer so the same model/migration code can
// target SQLite (used here for zero-config local + CI testing) or a full
// PostgreSQL instance in production by simply changing the `dialect` and
// connection options below.
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: storagePath,
  logging: false,
});

module.exports = sequelize;
