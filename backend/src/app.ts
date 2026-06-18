// import express from "express";
// import cors from "cors";
// import cookieParser from "cookie-parser";
// import authRoutes from "./routes/auth.routes.js";

// const app = express();

// app.use(
//     cors({
//         origin: process.env.FRONTEND_URL || "http://localhost:3000",
//         credentials: true,
//     })
// );
// app.use(express.json());
// app.use(cookieParser());

// // test route
// app.get("/", (req, res) => {
//     res.json({ success: true, message: "API is running" });
// });

// // auth routes
// app.use("/api/v1/auth", authRoutes);

// export default app;



import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import morgan from 'morgan';


// Creates the application.
const app = express();

// security ;- Helmet protects the application from common web vulnerabilities.
app.use(helmet());

//cors: Allows frontend to communicate with backend.
// IF you are using cookies - credentials: true must be enabled
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true
}))

//Cookie Parser ;- read cookie from incoming requests.
app.use(cookieParser());

// Body Parser :- Reading JSON data from incoming requests.
app.use(express.json());

app.use(compression());
app.use(morgan('dev'));