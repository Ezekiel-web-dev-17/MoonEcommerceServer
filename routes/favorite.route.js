import express from "express";
import {
    getFavorites,
    createFavorite,
    deleteFavorite
} from "../controllers/favorite.controller.js";
import { userAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", userAuth, getFavorites);
router.post("/:productId", userAuth, createFavorite);
router.delete("/:favoriteId", userAuth, deleteFavorite);

export default router;
