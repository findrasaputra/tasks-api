"use strict";

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logger (development only)
if (process.env.NODE_ENV !== "production") {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// ─── Response helpers (global) ───────────────────────────────────────────────

/**
 * Send a structured JSON response.
 * @param {import('express').Response} res
 * @param {number} status_code  HTTP status code
 * @param {string} message      Human-readable message
 * @param {*}      [data=null]  Response payload
 */
global.defaultResponse = (res, status_code, message, data = null) =>
  res.status(status_code).json({ status_code, message, data });

/**
 * Send a 500 error response.
 * @param {import('express').Response} res
 * @param {string} [message]
 */
global.defaultError = (res, message = "Something went wrong.") =>
  res.status(500).json({ status_code: 500, message, data: null });

// ─── Routes ───────────────────────────────────────────────────────────────────

require("./app/routes/auth.routes")(app);
require("./app/routes/task.routes")(app);

app.get("/healthcheck", (_req, res) => res.status(200).json({ status: "ok" }));

// 404 handler
app.use((_req, res) =>
  res.status(404).json({ status_code: 404, message: "Route not found.", data: null })
);

// Global error handler (must have 4 args for Express to treat it as error middleware)
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ status_code: 500, message: "Internal server error.", data: null });
});

// ─── Database sync & server start ────────────────────────────────────────────

const db = require("./app/models");

db.sequelize
  .sync()
  .then(() => {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to sync database:", err.message);
    process.exit(1);
  });

process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err.message);
});

module.exports = app;
