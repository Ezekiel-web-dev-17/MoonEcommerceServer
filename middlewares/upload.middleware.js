import multer from "multer";
import { AppError } from "./error.midleware.js";

// Memory storage keeps files in buffer for direct Cloudinary streaming
const storage = multer.memoryStorage();

// File filter allowing image mime types only
const fileFilter = (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new AppError("Only image files (jpg, jpeg, png, webp) are allowed!", 400), false);
    }
};

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB max per file
    }
});

// Allow uploading up to 5 images under the field name 'images'
export const uploadProductImages = upload.array("images", 5);
