import Rating from "../models/rating.model.js";
import { Product } from "../models/product.model.js";
import { updateProductRatingStats } from "../helpers/productRating.helper.js";

export const createRating = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { productId } = req.params;
        const { rating } = req.body;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!productId) {
            return res.status(400).json({ message: "Product ID is required" });
        }

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: "Rating must be a number between 1 and 5" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // Create or update user rating for this product (upsert)
        await Rating.findOneAndUpdate(
            { userId, productId },
            { rating },
            { upsert: true, new: true, runValidators: true }
        );

        // Recalculate and save averageRating and totalRating on the product
        await updateProductRatingStats(productId);

        res.status(201).json({ message: "Rating saved successfully" });
    } catch (error) {
        next(error);
    }
};

export const deleteRating = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { ratingId } = req.params;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!ratingId) {
            return res.status(400).json({ message: "Rating ID is required" });
        }

        const rating = await Rating.findById(ratingId);

        if (!rating) {
            return res.status(404).json({ message: "Rating not found" });
        }

        const isOwner = rating.userId.toString() === userId.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: "Forbidden: You do not have permission to delete this rating." });
        }

        const productId = rating.productId;
        await rating.deleteOne();

        // Recalculate rating stats after deletion
        await updateProductRatingStats(productId);

        res.status(200).json({ message: "Rating deleted successfully" });
    } catch (error) {
        next(error);
    }
};
