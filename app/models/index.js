"use strict";

const Sequelize = require("sequelize");
const dbConfig = require("../config/db.config");

const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  port: dbConfig.PORT,
  dialect: dbConfig.dialect,
  pool: dbConfig.pool,
  logging: false,
});

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.user = require("./user.model")(sequelize, Sequelize);
db.task = require("./task.model")(sequelize, Sequelize);

// Associations
db.user.hasMany(db.task, { foreignKey: "userId", onDelete: "CASCADE" });
db.task.belongsTo(db.user, { foreignKey: "userId" });

module.exports = db;
