import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthUser } from "../types/express.js";

export const auth = (req: Request, res: Response, next: NextFunction) => {
    try {
        const token =
            req.cookies?.token ||
            req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET as string
        ) as AuthUser;

        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }
};

export const isStudent = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.accountType !== "Student") {
        return res.status(403).json({
            success: false,
            message: "Student access required",
        });
    }
    next();
};

export const isInstructor = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.accountType !== "Instructor") {
        return res.status(403).json({
            success: false,
            message: "Instructor access required",
        });
    }
    next();
};

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.accountType !== "Admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access required",
        });
    }
    next();
};
