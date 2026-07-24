import { NODE_ENV } from "../config/config.js";

/**
 * Custom application error class.
 * Throw this in controllers/services to send a predictable error response.
 *
 * @example throw new AppError("Product not found", 404);
 */
export class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}

/* ------------------------------------------------------------------ */
/*  Helpers – normalise common third-party errors into AppError shape  */
/* ------------------------------------------------------------------ */

/** Mongoose CastError (e.g. invalid ObjectId) */
const handleCastError = (err) =>
    new AppError(`Invalid ${err.path}: ${err.value}`, 400);

/** Mongoose ValidationError */
const handleValidationError = (err) => {
    const messages = Object.values(err.errors).map((e) => e.message);
    return new AppError(`Validation failed: ${messages.join(". ")}`, 400);
};

/** MongoDB duplicate-key error (code 11000) */
const handleDuplicateKeyError = (err) => {
    const field = Object.keys(err.keyValue).join(", ");
    return new AppError(
        `Duplicate value for field(s): ${field}. Please use another value.`,
        409,
    );
};

/** jsonwebtoken – invalid token */
const handleJWTError = () =>
    new AppError("Invalid token. Please log in again.", 401);

/** jsonwebtoken – expired token */
const handleJWTExpiredError = () =>
    new AppError("Your token has expired. Please log in again.", 401);

/* ------------------------------------------------------------------ */
/*  Express error-handling middleware (4-arg signature)                 */
/* ------------------------------------------------------------------ */

const errorMiddleware = (err, _req, res, _next) => {
    err.statusCode = err.statusCode || 500;
    err.message = err.message || "Internal Server Error";

    // In production, normalise known error types
    let error = { ...err, message: err.message };

    if (err.name === "CastError") error = handleCastError(err);
    if (err.name === "ValidationError") error = handleValidationError(err);
    if (err.code === 11000) error = handleDuplicateKeyError(err);
    if (err.name === "JsonWebTokenError") error = handleJWTError();
    if (err.name === "TokenExpiredError") error = handleJWTExpiredError();

    res.status(err.statusCode).json({
        success: false,
        status: err.statusCode,
        message: err.message,
    });
};

export default errorMiddleware;
