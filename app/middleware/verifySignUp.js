"use strict";

const { Op } = require("sequelize");
const db = require("../models");
const User = db.user;

/**
 * Reject the request early if the email is already registered.
 * Uses case-insensitive match to prevent duplicate accounts.
 */
const checkDuplicateEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        status_code: 400,
        message: "email is required.",
        data: null,
      });
    }

    const existing = await User.findOne({
      where: { email: { [Op.iLike]: email } },
    });

    if (existing) {
      return res.status(400).json({
        status_code: 400,
        message: "Email is already in use.",
        data: null,
      });
    }

    next();
  } catch (err) {
    console.error("checkDuplicateEmail error:", err);
    return res.status(500).json({
      status_code: 500,
      message: "Error checking email availability.",
      data: null,
    });
  }
};

module.exports = { checkDuplicateEmail };
