"use strict";

const { authJwt, verifySignUp } = require("../middleware");
const controller = require("../controllers/auth.controller");

module.exports = (app) => {
  // POST /api/auth/signup   — register with email + password
  app.post(
    "/api/auth/signup",
    [verifySignUp.checkDuplicateEmail],
    controller.signup
  );

  // POST /api/auth/signin         — authenticate, receive JWT
  app.post("/api/auth/signin", controller.signin);

  // POST /api/auth/signin/social  — exchange Firebase ID token for JWT
  app.post("/api/auth/signin/social", controller.signinSocial);

  // GET  /api/auth/verify         — validate JWT, return user profile
  app.get("/api/auth/verify", [authJwt.verifyToken], controller.verifyToken);
};
