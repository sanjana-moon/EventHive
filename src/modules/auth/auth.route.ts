import { Router } from "express";
import { authController } from "./auth.controller";
import { validateRequest } from "../../middleware/validateRequest";
import { loginSchema, signupSchema } from "./auth.validation";

const router = Router();

// POST /api/v1/auth/signup
router.post("/signup", validateRequest(signupSchema), authController.signup);

router.post("/signup", validateRequest(signupSchema), authController.signup);
router.post("/login", validateRequest(loginSchema), authController.login);

export const authRoute = router;