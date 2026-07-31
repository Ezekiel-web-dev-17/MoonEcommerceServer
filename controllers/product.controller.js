import { Dimension, Product } from "../models/product.model.js";
import { uploadToCloudinary } from "../config/cloudinary.js";

export const getProducts = async (req, res, next) => {
    try {
        const { limit = 12, sort = 'asc', skip = 0 } = req.query;

        const products = await Product.find()
            .sort({ createdAt: sort })
            .skip(skip)
            .limit(limit)
            .select("name images price details")

        const total = await Product.countDocuments();

        if (!products || total === 0) {
            return res.status(404).json({ message: "No products found" });
        }

        res.status(200).json({
            products,
            total
        })

    } catch (error) {
        next(error)
    }
}

export const newArrivals = async (req, res, next) => {
    try {
        const products = await Product.find()
            .sort({ createdAt: "desc" })
            .limit(4)
            .select("name images price details");

        if (!products || products.length === 0) {
            return res.status(404).json({ message: "No new products found" });
        }

        res.status(200).json(products);
    } catch (error) {
        next(error);
    }
}

export const filterProducts = async (req, res, next) => {
    try {
        // Safe destructuring with default fallbacks
        const {
            data = {},
            sortBy = "name",
            sortOrder = "asc",
            skip = 0,
            limit = 12
        } = req.body || {};

        const { category, minPrice, maxPrice, tags } = data;

        // Dynamically build Mongoose query object
        const query = {};

        if (category) {
            query.category = category;
        }

        if (Array.isArray(tags) && tags.length > 0) {
            query.tags = { $in: tags };
        } else if (typeof tags === "string" && tags.trim()) {
            query.tags = tags.trim();
        }

        if (minPrice !== undefined || maxPrice !== undefined) {
            query.price = {};
            if (minPrice !== undefined) query.price.$gte = Number(minPrice);
            if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
        }

        // Standardize pagination & sort parameters
        const parsedLimit = Math.max(1, parseInt(limit, 10) || 12);
        const parsedSkip = Math.max(0, parseInt(skip, 10) || 0);
        const sortDirection = sortOrder === "desc" ? -1 : 1;

        const [filteredProducts, total] = await Promise.all([
            Product.find(query)
                .select("name images price details")
                .skip(parsedSkip)
                .limit(parsedLimit)
                .sort({ [sortBy]: sortDirection }),
            Product.countDocuments(query)
        ]);

        // Return 200 OK with data and total count
        res.status(200).json({
            products: filteredProducts,
            total,
            page: Math.floor(parsedSkip / parsedLimit) + 1,
            totalPages: Math.ceil(total / parsedLimit)
        });
    } catch (error) {
        next(error);
    }
};

export const getProductById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id)
            .populate("dimension", "height width depth weight")
            .populate("colors", "name hex")
            .populate({
                path: "reviews",
                select: "rating comment userId",
                populate: { path: "userId", select: "name" }
            })


        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error) {
        next(error);
    }
}

export const getSimilarProducts = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const query = {
            category: product.category,
            _id: { $ne: product._id }
        };

        if (product.colors?.length > 0) {
            const colorNames = product.colors.map(c => c.name);
            query["colors.name"] = { $in: colorNames };
        }

        if (product.tags?.length > 0) {
            query.tags = { $in: product.tags };
        }

        const similarProducts = await Product.find(query)
            .select("name images price")
            .limit(4);

        res.status(200).json(similarProducts);
    } catch (error) {
        next(error);
    }
};


export const createProduct = async (req, res, next) => {
    let savedDimension = null;
    try {
        let imageUrls = [];

        // 1. Upload files to Cloudinary if image files were uploaded via multipart form
        if (req.files && req.files.length > 0) {
            const uploadPromises = req.files.map(file => uploadToCloudinary(file.buffer, "products"));
            const uploadResults = await Promise.all(uploadPromises);
            imageUrls = uploadResults.map(result => result.secure_url);
        } else if (req.body.images) {
            // Fallback if images array of URLs was passed in JSON body
            imageUrls = typeof req.body.images === "string" ? JSON.parse(req.body.images) : req.body.images;
        }

        // Support JSON stringified fields if sent via multipart form-data
        let bodyData = { ...req.body };
        if (typeof bodyData.colors === "string") bodyData.colors = JSON.parse(bodyData.colors);
        if (typeof bodyData.dimension === "string") bodyData.dimension = JSON.parse(bodyData.dimension);
        if (typeof bodyData.tags === "string") bodyData.tags = JSON.parse(bodyData.tags);

        const {
            name,
            category,
            price,
            discountedPrice,
            dimension: { height, width, depth, weight } = {},
            stock,
            colors,
            details,
            tags
        } = bodyData;

        // 2. Save dimension document
        savedDimension = await Dimension.create({ height, width, depth, weight });

        // 3. Create product
        const product = new Product({
            name,
            images: imageUrls,
            category,
            price,
            discountedPrice,
            dimension: savedDimension._id,
            stock,
            colors,
            details,
            tags
        });

        await product.save();

        res.status(201).json(product);
    } catch (error) {
        // If product saving failed after creating dimension, clean up orphaned dimension
        if (savedDimension?._id) {
            await Dimension.findByIdAndDelete(savedDimension._id);
        }
        next(error);
    }
};

export const updateProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        let updateData = { ...req.body };

        // Support stringified fields if sent via multipart form-data
        if (typeof updateData.colors === "string") updateData.colors = JSON.parse(updateData.colors);
        if (typeof updateData.dimension === "string") updateData.dimension = JSON.parse(updateData.dimension);
        if (typeof updateData.tags === "string") updateData.tags = JSON.parse(updateData.tags);

        // Upload new image files to Cloudinary if provided
        if (req.files && req.files.length > 0) {
            const uploadPromises = req.files.map(file => uploadToCloudinary(file.buffer, "products"));
            const uploadResults = await Promise.all(uploadPromises);
            updateData.images = uploadResults.map(result => result.secure_url);
        } else if (typeof updateData.images === "string") {
            updateData.images = JSON.parse(updateData.images);
        }

        const { dimension, ...fieldsToUpdate } = updateData;

        // 1. Check if product exists
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // 2. If dimension data is provided, update the linked Dimension document
        if (dimension && typeof dimension === "object") {
            await Dimension.findByIdAndUpdate(
                product.dimension,
                { $set: dimension },
                { runValidators: true }
            );
        }

        // 3. Update the Product with provided fields
        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            { $set: fieldsToUpdate },
            { new: true, runValidators: true }
        ).populate("dimension", "height width depth weight");

        res.status(200).json(updatedProduct);
    } catch (error) {
        next(error);
    }
};

export const deleteProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (product.dimension) {
            await Dimension.findByIdAndDelete(product.dimension);
        }

        await product.deleteOne();

        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        next(error);
    }
};
