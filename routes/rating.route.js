import express from "express";
import {
    createRating,
    deleteRating
} from "../controllers/rating.controller.js";

const router = express.Router();

router.post("/:productId", createRating);
router.delete("/:ratingId", deleteRating);

export default router;
