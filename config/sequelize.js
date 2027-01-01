var Sequelize = require('sequelize');

var env = process.env.NODE_ENV || 'development';
var config = require('./config');
var sequelize;

if (env === 'development') {
  sequelize = new Sequelize(
    config.development.database,
    config.development.username,
    config.development.password,
    {
      host: config.development.host,
      dialect: 'mysql',
      dialectModule: require('mysql2'),
      dialectOptions: {
        charset: config.defaults.charset,
        collate: config.defaults.collate
      },
      pool: {
        max: 5,
        min: 1,
        idle: 10000
      }
    }
  );
} else {
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'mysql',
    dialectModule: require('mysql2'),
    pool: config.production.pool
  });
}

module.exports = sequelize;