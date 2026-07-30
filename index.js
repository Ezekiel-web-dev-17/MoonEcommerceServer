import app from "./server.js";
import mongoose from "mongoose";
import { MONGO_URI, PORT, NODE_ENV } from "./config/config.js";
import { seedDatabase } from "./config/seed.js";

const startServer = async () => {
    try {
        if (!MONGO_URI) {
            throw new Error("MONGO_URI environment variable is missing. Please set MONGO_URI in your environment variables.");
        }

        await mongoose.connect(MONGO_URI);
        console.log("Database connected");

        if (NODE_ENV !== "production") {
            await seedDatabase();
        }

        const port = PORT || 5000;
        app.listen(port, () => {
            console.log(`Server running at http://localhost:${port}`);
        });
    } catch (err) {
        console.error("Error starting server:", err.message);
        process.exit(1);
    }
};

startServer();
