"use strict";

module.exports = (sequelize, Sequelize) => {
  return sequelize.define("task", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: Sequelize.UUID,
      allowNull: false,
    },
    title: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    status: {
      type: Sequelize.ENUM("pending", "in_progress", "done"),
      defaultValue: "pending",
    },
    priority: {
      type: Sequelize.ENUM("low", "medium", "high"),
      defaultValue: "medium",
    },
    dueDate: {
      type: Sequelize.DATE,
      allowNull: true,
    },
  });
};
