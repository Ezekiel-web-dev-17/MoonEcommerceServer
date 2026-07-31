import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/config.js";
import USER from "../models/userModel.js";

/**
 * Authentication Middleware: Verifies JWT from Authorization header or cookie
 */
const userAuth = async (req, res, next) => {
    try {
        let token;
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1];
        } else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized! Authentication token is missing."
            });
        }

        if (!JWT_SECRET) {
            throw new Error("JWT_SECRET environment variable is missing.");
        }

        const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
        
        // Fetch user from DB to get the latest role and details
        const user = await USER.findById(decoded.userId).select("-password");
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized! User no longer exists."
            });
        }

        req.user = {
            userId: user._id,
            _id: user._id,
            email: user.email,
            role: user.role,
            Name: user.Name
        };

        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Unauthorized! Invalid or expired token."
            });
        }
        next(error);
    }
};

/**
 * Higher-order Authorization Middleware: Restricts access to specified roles
 * @param  {...string} allowedRoles 
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized! Please log in first."
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Forbidden! Access restricted to roles: ${allowedRoles.join(", ")}.`
            });
        }

        next();
    };
};

/**
 * Admin-only Authorization Middleware
 */
const adminAuth = authorize("admin");

const auth = userAuth;

export { auth, userAuth, authorize, adminAuth };