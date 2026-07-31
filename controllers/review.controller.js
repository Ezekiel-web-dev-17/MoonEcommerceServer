import { Product } from "../models/product.model.js";
import Review from "../models/review.model.js";

export const createReview = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { productId } = req.params;
        const { rating, comment } = req.body;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!productId) {
            return res.status(400).json({ message: "Product ID is required" });
        }

        if (!rating || !comment) {
            return res.status(400).json({ message: "Rating and comment are required" });
        }
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const review = await Review.create({
            userId,
            productId,
            rating,
            comment
        });

        // Link review to product
        await Product.findByIdAndUpdate(productId, {
            $push: { reviews: review._id }
        });

        res.status(201).json(review);
    } catch (error) {
        next(error);
    }
};

export const deleteReview = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { reviewId } = req.params;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!reviewId) {
            return res.status(400).json({ message: "Review ID is required" });
        }

        const review = await Review.findById(reviewId);

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        const isOwner = review.userId.toString() === userId.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: "Forbidden: You do not have permission to delete this review." });
        }

        const productId = review.productId;
        await review.deleteOne();

        // Unlink review from product
        await Product.findByIdAndUpdate(productId, {
            $pull: { reviews: review._id }
        });

        res.status(200).json({ message: "Review deleted successfully" });
    } catch (error) {
        next(error);
    }
};