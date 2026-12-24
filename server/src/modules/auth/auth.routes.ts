import { Router } from "express";

import {
  registerController,
  loginController,
  refreshController,
  logoutController,
  meController
} from "./auth.controller.js";

import { authenticate } from "../../middleware/authenticate.js";

import { validateBody } from "../../middleware/validate.js";

import {
  registerSchema,
  loginSchema,
} from "./auth.validation.js";

const router = Router();

// Customer registration
router.post(
  "/register",
  validateBody(registerSchema),
  registerController
);

// Admin and customer login
router.post(
  "/login",
  validateBody(loginSchema),
  loginController
);

router.post("/refresh", refreshController);
router.post("/logout", logoutController);
router.get("/me", authenticate, meController);

export default router;