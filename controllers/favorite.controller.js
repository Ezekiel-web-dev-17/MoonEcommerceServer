import { Favorite } from "../models/favorites.model.js";

export const getFavorites = async (req, res, next) => {
    try {
        const { userId } = req.user;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const favorites = await Favorite.find({ userId })
            .populate("productId", "name images price")

        if (!favorites || favorites.length === 0) {
            return res.status(404).json({ message: "No favorites found" });
        }

        res.status(200).json(favorites);
    } catch (error) {
        next(error);
    }
}

export const createFavorite = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { productId } = req.params;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!productId) {
            return res.status(400).json({ message: "Product ID is required" });
        }

        const favorite = await Favorite.create({
            userId,
            productId
        });

        res.status(201).json(favorite);
    } catch (error) {
        next(error);
    }
}

export const deleteFavorite = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { favoriteId } = req.params;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!favoriteId) {
            return res.status(400).json({ message: "Favorite ID is required" });
        }

        const favorite = await Favorite.findById(favoriteId);

        if (!favorite) {
            return res.status(404).json({ message: "Favorite not found" });
        }

        const isOwner = favorite.userId.toString() === userId.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: "Forbidden: You do not have permission to delete this favorite." });
        }

        await favorite.deleteOne();

        res.status(200).json({ message: "Favorite deleted successfully" });
    } catch (error) {
        next(error);
    }
}