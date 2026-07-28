import express from "express";
import {
    getProducts,
    newArrivals,
    filterProducts,
    getProductById,
    getSimilarProducts,
    createProduct,
    updateProduct
} from "../controllers/product.controller.js";
import { uploadProductImages } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/new-arrivals", newArrivals);
router.post("/filter", filterProducts);
router.get("/:id", getProductById);
router.get("/:id/similar", getSimilarProducts);
router.post("/", uploadProductImages, createProduct);
router.patch("/:id", uploadProductImages, updateProduct);

export default router;
