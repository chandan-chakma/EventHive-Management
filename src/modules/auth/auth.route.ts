import { Router } from "express";
import { authController } from "./auth.controller.js";
import auth from "../../middleware/auth.midlleware.js";
import { USER_ROLE } from "../../middleware/types/types.js";

const router = Router();

router.post('/signup', authController.signUpUser);
router.post('/login',authController.loginUser)


export const authRouter = router;