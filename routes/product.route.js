import express from "express";
import {
    getProducts,
    newArrivals,
    filterProducts,
    getProductById,
    getSimilarProducts,
    createProduct,
    updateProduct,
    deleteProduct
} from "../controllers/product.controller.js";
import { uploadProductImages } from "../middlewares/upload.middleware.js";
import { userAuth, adminAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/new-arrivals", newArrivals);
router.post("/filter", filterProducts);
router.get("/:id", getProductById);
router.get("/:id/similar", getSimilarProducts);
router.post("/", userAuth, adminAuth, uploadProductImages, createProduct);
router.patch("/:id", userAuth, adminAuth, uploadProductImages, updateProduct);
router.delete("/:id", userAuth, adminAuth, deleteProduct);

export default router;
