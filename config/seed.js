import { Dimension, Product } from "../models/product.model.js";

const sampleProducts = [
    {
        name: "Artisan Ceramic Plate Set",
        images: [
            "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800",
            "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800"
        ],
        category: "Dinnerware",
        price: 85,
        discountedPrice: 75,
        stock: 30,
        details: "Handcrafted ceramic dinner plate set with smooth glazed finish. Microwave and dishwasher safe.",
        tags: ["ceramic", "dinnerware", "kitchen", "plates"],
        colors: [
            { name: "Cream White", hex: "#F5F5DC" },
            { name: "Slate Gray", hex: "#708090" }
        ],
        dimension: {
            height: 3,
            width: 27,
            depth: 27,
            weight: 900
        }
    },
    {
        name: "Nordic Stoneware Coffee Mug",
        images: [
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800",
            "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=800"
        ],
        category: "Ceramic",
        price: 28,
        discountedPrice: 22,
        stock: 60,
        details: "Ergonomic ceramic mug designed for coffee and tea lovers. Holds 350ml.",
        tags: ["mug", "coffee", "ceramic", "nordic"],
        colors: [
            { name: "Terracotta", hex: "#E2725B" },
            { name: "Matte Black", hex: "#1C1C1C" }
        ],
        dimension: {
            height: 10,
            width: 9,
            depth: 9,
            weight: 380
        }
    },
    {
        name: "Minimalist Wooden Lounge Chair",
        images: [
            "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800",
            "https://images.unsplash.com/photo-1580481072645-022f9a6d8594?w=800"
        ],
        category: "Furniture",
        price: 340,
        discountedPrice: 299,
        stock: 12,
        details: "Solid oak wood frame with premium linen upholstered cushions. Designed for modern living rooms.",
        tags: ["furniture", "chair", "wood", "modern"],
        colors: [
            { name: "Natural Oak", hex: "#C3A382" },
            { name: "Charcoal Black", hex: "#333333" }
        ],
        dimension: {
            height: 82,
            width: 75,
            depth: 70,
            weight: 12500
        }
    },
    {
        name: "Abstract Golden Wave Canvas Art",
        images: [
            "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800"
        ],
        category: "Decor Art",
        price: 150,
        discountedPrice: 130,
        stock: 15,
        details: "Textured canvas wall art featuring gold leaf accents and subtle neutral tones.",
        tags: ["decor", "art", "canvas", "wall-art"],
        colors: [
            { name: "Gold & White", hex: "#D4AF37" }
        ],
        dimension: {
            height: 100,
            width: 70,
            depth: 4,
            weight: 2800
        }
    },
    {
        name: "Luxury Porcelain Tea Gift Set",
        images: [
            "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800"
        ],
        category: "Gifts sets",
        price: 120,
        discountedPrice: 99,
        stock: 25,
        details: "Complete 6-piece porcelain teapot and cup gift set packaged in a luxury gift box.",
        tags: ["gift", "tea", "porcelain", "luxury"],
        colors: [
            { name: "Emerald Gold", hex: "#004B49" }
        ],
        dimension: {
            height: 18,
            width: 32,
            depth: 24,
            weight: 1850
        }
    },
    {
        name: "Handcrafted Marble Serving Tray",
        images: [
            "https://images.unsplash.com/photo-1615873968403-89e068629265?w=800"
        ],
        category: "Dinnerware",
        price: 95,
        discountedPrice: 80,
        stock: 20,
        details: "Real Carrara marble serving board with brass handles. Perfect for charcuterie and appetizers.",
        tags: ["marble", "serving", "kitchen", "dinnerware"],
        colors: [
            { name: "White Marble", hex: "#F8F8F8" }
        ],
        dimension: {
            height: 3,
            width: 40,
            depth: 25,
            weight: 2400
        }
    },
    {
        name: "Terracotta Table Vase",
        images: [
            "https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?w=800"
        ],
        category: "Ceramic",
        price: 48,
        discountedPrice: 40,
        stock: 35,
        details: "Earthy matte terracotta ceramic vase suitable for dried flowers and pampas grass.",
        tags: ["vase", "ceramic", "terracotta", "decor"],
        colors: [
            { name: "Warm Clay", hex: "#B85D43" }
        ],
        dimension: {
            height: 25,
            width: 16,
            depth: 16,
            weight: 1100
        }
    },
    {
        name: "Modern Oak Wood Side Table",
        images: [
            "https://images.unsplash.com/photo-1532323544230-7191fd51bc1b?w=800"
        ],
        category: "Furniture",
        price: 180,
        discountedPrice: 155,
        stock: 18,
        details: "Compact round side table crafted from sustainably sourced solid oak.",
        tags: ["furniture", "table", "wood", "side-table"],
        colors: [
            { name: "Light Oak", hex: "#D6C4A6" }
        ],
        dimension: {
            height: 55,
            width: 45,
            depth: 45,
            weight: 5400
        }
    }
];

export const seedDatabase = async () => {
    try {
        const count = await Product.countDocuments();
        if (count > 0) {
            console.log(`Database already has ${count} products. Skipping seeding.`);
            return;
        }

        console.log("Seeding initial products into database...");

        for (const item of sampleProducts) {
            const { dimension: dimData, ...productData } = item;

            // 1. Create linked dimension
            const savedDimension = await Dimension.create(dimData);

            // 2. Create product referencing saved dimension
            await Product.create({
                ...productData,
                dimension: savedDimension._id
            });
        }

        console.log(`Successfully seeded ${sampleProducts.length} products into database.`);
    } catch (error) {
        console.error("Error seeding database:", error.message);
    }
};
