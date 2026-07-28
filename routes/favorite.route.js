import express from "express";
import {
    getFavorites,
    createFavorite,
    deleteFavorite
} from "../controllers/favorite.controller.js";

const router = express.Router();

router.get("/", getFavorites);
router.post("/:productId", createFavorite);
router.delete("/:favoriteId", deleteFavorite);

export default router;
