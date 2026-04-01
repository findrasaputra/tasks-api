"use strict";

const jwt = require("jsonwebtoken");
const authConfig = require("../config/auth.config");

/**
 * Verify the Bearer token from the Authorization header.
 * On success, attaches req.userId and req.userEmail for downstream handlers.
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(403).json({
      status_code: 403,
      message: "No token provided.",
      data: null,
    });
  }

  const token = authHeader.split(" ")[1]; // "Bearer <token>"

  if (!token) {
    return res.status(403).json({
      status_code: 403,
      message: "Malformed authorization header.",
      data: null,
    });
  }

  jwt.verify(token, authConfig.secret, (err, decoded) => {
    if (err) {
      return res.status(401).json({
        status_code: 401,
        message: "Unauthorized. Token invalid or expired.",
        data: null,
      });
    }

    req.userId = decoded.id;
    req.userEmail = decoded.email;
    next();
  });
};

module.exports = { verifyToken };
