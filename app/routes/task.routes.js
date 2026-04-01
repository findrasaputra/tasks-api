"use strict";

const { authJwt } = require("../middleware");
const controller = require("../controllers/task.controller");

// All task routes require a valid JWT (verifyToken middleware).

module.exports = (app) => {
  // POST   /api/tasks        — create a task
  app.post("/api/tasks", [authJwt.verifyToken], controller.createTask);

  // GET    /api/tasks        — list all tasks for the authenticated user
  app.get("/api/tasks", [authJwt.verifyToken], controller.getTasks);

  // GET    /api/tasks/:id    — get a single task
  app.get("/api/tasks/:id", [authJwt.verifyToken], controller.getTask);

  // PUT    /api/tasks/:id    — update a task
  app.put("/api/tasks/:id", [authJwt.verifyToken], controller.updateTask);

  // DELETE /api/tasks/:id    — delete a task
  app.delete("/api/tasks/:id", [authJwt.verifyToken], controller.deleteTask);
};
