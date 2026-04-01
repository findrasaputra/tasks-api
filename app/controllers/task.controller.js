"use strict";

const db = require("../models");
const Task = db.task;

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * POST /api/tasks
 * Create a new task for the authenticated user.
 */
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    if (!title) {
      return defaultResponse(res, 400, "title is required.");
    }

    const task = await Task.create({
      userId: req.userId,
      title,
      description,
      status,
      priority,
      dueDate,
    });

    return defaultResponse(res, 201, "Task created.", task);
  } catch (err) {
    console.error("createTask error:", err);
    return defaultError(res);
  }
};

/**
 * GET /api/tasks
 * List all tasks belonging to the authenticated user.
 */
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { userId: req.userId },
      order: [["createdAt", "DESC"]],
    });

    return defaultResponse(res, 200, "Tasks retrieved.", tasks);
  } catch (err) {
    console.error("getTasks error:", err);
    return defaultError(res);
  }
};

/**
 * GET /api/tasks/:id
 * Get a single task by ID (must belong to the authenticated user).
 */
const getTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!task) {
      return defaultResponse(res, 404, "Task not found.");
    }

    return defaultResponse(res, 200, "Task retrieved.", task);
  } catch (err) {
    console.error("getTask error:", err);
    return defaultError(res);
  }
};

/**
 * PUT /api/tasks/:id
 * Update a task (must belong to the authenticated user).
 * Only provided fields are updated.
 */
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!task) {
      return defaultResponse(res, 404, "Task not found.");
    }

    const { title, description, status, priority, dueDate } = req.body;
    await task.update({ title, description, status, priority, dueDate });

    return defaultResponse(res, 200, "Task updated.", task);
  } catch (err) {
    console.error("updateTask error:", err);
    return defaultError(res);
  }
};

/**
 * DELETE /api/tasks/:id
 * Delete a task (must belong to the authenticated user).
 */
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!task) {
      return defaultResponse(res, 404, "Task not found.");
    }

    await task.destroy();

    return defaultResponse(res, 200, "Task deleted.");
  } catch (err) {
    console.error("deleteTask error:", err);
    return defaultError(res);
  }
};

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
