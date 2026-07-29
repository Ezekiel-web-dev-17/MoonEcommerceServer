import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import errorMiddleware, { AppError } from "./middlewares/error.midleware.js";
import rateLimit from "express-rate-limit";

import productRouter from "./routes/product.route.js";
import reviewRouter from "./routes/review.route.js";
import ratingRouter from "./routes/rating.route.js";
import favoriteRouter from "./routes/favorite.route.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(helmet());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.get("/health", (_req, res) => {
  res.send({ success: true, date: new Date().toLocaleString() });
});

// Mount application routes
app.use("/api/v1/products", productRouter);
app.use("/api/v1/reviews", reviewRouter);
app.use("/api/v1/ratings", ratingRouter);
app.use("/api/v1/favorites", favoriteRouter);
app.use("/api/v1/auth", userRoutes);

// Catch-all for undefined routes
app.all("/{*splat}", (req, _res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl} on this server`, 404));
});

// Global error handler (must be last)
app.use(errorMiddleware);

export default app;
