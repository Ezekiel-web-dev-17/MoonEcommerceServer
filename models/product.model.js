import mongoose from "mongoose";

const transformOptions = {
    virtuals: true,
    transform: (_doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
    }
};

const dimensionTransformOptions = {
    virtuals: false,
    transform: (_doc, ret) => {
        delete ret.id;
        delete ret._id;
        delete ret.__v;
        delete ret.createdAt;
        delete ret.updatedAt;
        return ret;
    }
};

const colorTransformOptions = {
    virtuals: false,
    transform: (_doc, ret) => {
        delete ret.id;
        delete ret._id;
        delete ret.__v;
        return ret;
    }
};

const dimensionSchema = mongoose.Schema(
    {
        height: {
            type: Number,
            required: true,
            min: 1
        },
        width: {
            type: Number,
            required: true,
            min: 1
        },
        depth: {
            type: Number,
            required: true,
            min: 1
        },
        weight: {
            type: Number,
            required: true,
            min: 1
        },
    },
    {
        timestamps: true,
        toJSON: dimensionTransformOptions,
        toObject: dimensionTransformOptions
    }
);

const colorSchema = mongoose.Schema(
    {
        name: String,
        hex: String
    },
    {
        _id: false,
        id: false,
        toJSON: colorTransformOptions,
        toObject: colorTransformOptions
    }
);

const productSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        images: {
            type: [String],
            required: true
        },
        category: {
            type: String,
            enum: [
                "Dinnerware",
                "Ceramic",
                "Furniture",
                "Decor Art",
                "Gifts sets"
            ],
            required: true
        },
        price: {
            type: Number,
            required: true,
            min: 1
        },
        discountedPrice: {
            type: Number,
            required: true,
            min: 1
        },
        dimension: {
            ref: "Dimension",
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },
        stock: {
            type: Number,
            required: true,
            min: 0
        },
        colors: {
            type: [colorSchema],
            required: true
        },
        details: {
            type: String,
            required: true
        },
        averageRating: {
            type: Number,
            default: 0
        },
        totalRating: {
            type: Number,
            default: 0
        },
        reviews: {
            ref: "Review",
            type: [mongoose.Schema.Types.ObjectId]
        },
        tags: {
            type: [String]
        }
    },
    {
        timestamps: true,
        toJSON: transformOptions,
        toObject: transformOptions
    }
);

export const Product = mongoose.model("Product", productSchema);
export const Dimension = mongoose.model("Dimension", dimensionSchema);