import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import errorMiddleware, { AppError } from "./middlewares/error.midleware.js";
import rateLimit from "express-rate-limit";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(helmet())
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
}));

app.get("/health", (_req, res) => {
    res.send({ success: true, date: new Date().toLocaleString() })
})

// --- Routes will go here ---

// Catch-all for undefined routes
app.all("/{*splat}", (req, _res, next) => {
    next(new AppError(`Cannot find ${req.originalUrl} on this server`, 404));
});

// Global error handler (must be last)
app.use(errorMiddleware);

export default app;