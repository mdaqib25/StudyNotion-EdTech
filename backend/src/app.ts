import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";

const app = express();

app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        credentials: true,
    })
);
app.use(express.json());
app.use(cookieParser());

// test route
app.get("/", (req, res) => {
    res.json({ success: true, message: "API is running" });
});

// auth routes
app.use("/api/v1/auth", authRoutes);

export default app;
