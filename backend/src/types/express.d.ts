import type { JwtPayload } from "jsonwebtoken";

export interface AuthUser extends JwtPayload {
    id: string;
    email: string;
    accountType: "Admin" | "Student" | "Instructor";
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export {};
