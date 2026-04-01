"use strict";

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authConfig = require("../config/auth.config");
const db = require("../models");
const User = db.user;

// ─── Firebase Admin (optional) ───────────────────────────────────────────────
// Social login requires FIREBASE_ADMIN_* env vars. If not configured, the
// /signin/social endpoint returns 503 gracefully.

let firebaseAdmin = null;

try {
  const admin = require("firebase-admin");

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        // Newlines in .env private keys are stored as literal \n
        privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  }

  firebaseAdmin = admin;
} catch (_err) {
  console.warn("Firebase Admin SDK not available. Social login is disabled.");
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const generateToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, authConfig.secret, {
    expiresIn: authConfig.expiresIn,
  });

const safeUser = (user) => ({ id: user.id, name: user.name, email: user.email });

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * POST /api/auth/signup
 * Register a new local user with email + password.
 */
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !password) {
      return defaultResponse(res, 400, "name and password are required.");
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });
    const token = generateToken(user);

    return defaultResponse(res, 201, "User registered successfully.", {
      token,
      user: safeUser(user),
    });
  } catch (err) {
    console.error("signup error:", err);
    return defaultError(res);
  }
};

/**
 * POST /api/auth/signin
 * Authenticate with email + password, returns a JWT.
 */
const signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return defaultResponse(res, 400, "email and password are required.");
    }

    const user = await User.findOne({ where: { email } });

    if (!user || !user.password) {
      return defaultResponse(res, 401, "Invalid credentials.");
    }

    const isValid = bcrypt.compareSync(password, user.password);

    if (!isValid) {
      return defaultResponse(res, 401, "Invalid credentials.");
    }

    const token = generateToken(user);

    return defaultResponse(res, 200, "Signed in successfully.", {
      token,
      user: safeUser(user),
    });
  } catch (err) {
    console.error("signin error:", err);
    return defaultError(res);
  }
};

/**
 * POST /api/auth/signin/social
 * Verify a Firebase ID token and return a JWT.
 * Creates the user record on first sign-in.
 */
const signinSocial = async (req, res) => {
  try {
    if (!firebaseAdmin) {
      return defaultResponse(res, 503, "Social login is not configured on this server.");
    }

    const { firebaseToken } = req.body;

    if (!firebaseToken) {
      return defaultResponse(res, 400, "firebaseToken is required.");
    }

    const decoded = await firebaseAdmin.auth().verifyIdToken(firebaseToken);
    const { email, name, firebase } = decoded;

    // Normalise provider name: "google.com" → "google"
    const rawProvider = firebase?.sign_in_provider ?? "google.com";
    const provider = rawProvider.replace(".com", "");

    let user = await User.findOne({ where: { email } });

    if (!user) {
      user = await User.create({
        name: name ?? email.split("@")[0],
        email,
        provider,
      });
    }

    const token = generateToken(user);

    return defaultResponse(res, 200, "Signed in successfully.", {
      token,
      user: safeUser(user),
    });
  } catch (err) {
    console.error("signinSocial error:", err);
    return defaultError(res);
  }
};

/**
 * GET /api/auth/verify
 * Validate the current JWT and return the user profile.
 * Requires verifyToken middleware.
 */
const verifyToken = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId);

    if (!user) {
      return defaultResponse(res, 404, "User not found.");
    }

    return defaultResponse(res, 200, "Token is valid.", { user: safeUser(user) });
  } catch (err) {
    console.error("verifyToken error:", err);
    return defaultError(res);
  }
};

module.exports = { signup, signin, signinSocial, verifyToken };
