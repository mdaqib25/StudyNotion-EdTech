import { Router } from "express";
import {
    sendOTP,
    signUp,
    login,
    changePassword,
    logout,
} from "../controllers/auth.controller.js";
import {
    resetPasswordToken,
    resetPassword,
} from "../controllers/ResetPassword.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/sendotp", sendOTP);
router.post("/signup", signUp);
router.post("/login", login);
router.post("/logout", logout);
router.post("/changepassword", auth, changePassword);
router.post("/reset-password-token", resetPasswordToken);
router.post("/reset-password", resetPassword);

export default router;
