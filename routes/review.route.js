import express from "express";
import {
    createReview,
    deleteReview
} from "../controllers/review.controller.js";

const router = express.Router();

router.post("/:productId", createReview);
router.delete("/:reviewId", deleteReview);

export default router;
