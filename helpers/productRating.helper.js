import mongoose from "mongoose";
import Rating from "../models/rating.model.js";
import { Product } from "../models/product.model.js";

/**
 * Recalculates and updates totalRating and averageRating on a Product document
 * using MongoDB Aggregation over the Rating collection.
 * 
 * @param {string|mongoose.Types.ObjectId} productId
 */
export const updateProductRatingStats = async (productId) => {
    const stats = await Rating.aggregate([
        { $match: { productId: new mongoose.Types.ObjectId(productId) } },
        {
            $group: {
                _id: "$productId",
                totalRating: { $sum: 1 },
                averageRating: { $avg: "$rating" }
            }
        }
    ]);

    if (stats.length > 0) {
        await Product.findByIdAndUpdate(productId, {
            totalRating: stats[0].totalRating,
            averageRating: Math.round(stats[0].averageRating * 10) / 10
        });
    } else {
        await Product.findByIdAndUpdate(productId, {
            totalRating: 0,
            averageRating: 0
        });
    }
};
