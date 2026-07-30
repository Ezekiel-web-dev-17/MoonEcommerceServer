import { config } from "dotenv";

config({
    path: `.env.${process.env.NODE_ENV || "development"}.local`
});

// Fallback to default .env if specific local env file is not present
config();

export const {
    PORT,
    NODE_ENV,
    MONGO_URI,
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    JWT_SECRET
} = process.env;