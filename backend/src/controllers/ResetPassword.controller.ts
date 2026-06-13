import type { Request, Response } from "express";
import {
    resetPasswordTokenService,
    resetPasswordService,
} from "../services/auth.service.js";

// Reset Password Token
export const resetPasswordToken = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        await resetPasswordTokenService(email);

        return res.status(200).json({
            success: true,
            message: "Reset password link sent to your email",
        });
    } catch (error: unknown) {
        const message =
            error instanceof Error ? error.message : "Unable to send reset link";

        console.error("Reset Password Token Error:", message);

        return res.status(500).json({
            success: false,
            message,
        });
    }
};

// Reset Password
export const resetPassword = async (req: Request, res: Response) => {
    try {
        const { token, password, confirmPassword } = req.body;

        if (!token || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        await resetPasswordService(token, password, confirmPassword);

        return res.status(200).json({
            success: true,
            message: "Password reset successfully",
        });
    } catch (error: unknown) {
        const message =
            error instanceof Error ? error.message : "Password reset failed";

        console.error("Reset Password Error:", message);

        return res.status(500).json({
            success: false,
            message,
        });
    }
};
