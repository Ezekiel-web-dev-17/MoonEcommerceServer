import express from "express";
import {
    createRating,
    deleteRating
} from "../controllers/rating.controller.js";
import { userAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/:productId", userAuth, createRating);
router.delete("/:ratingId", userAuth, deleteRating);

export default router;
