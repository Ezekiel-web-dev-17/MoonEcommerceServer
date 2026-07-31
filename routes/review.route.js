import express from "express";
import {
    createReview,
    deleteReview
} from "../controllers/review.controller.js";
import { userAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/:productId", userAuth, createReview);
router.delete("/:reviewId", userAuth, deleteReview);

export default router;
