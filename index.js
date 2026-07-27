import app from "./server.js";
import mongoose from "mongoose";
import { MONGO_URI, PORT, NODE_ENV } from "./config/config.js";
import { seedDatabase } from "./config/seed.js";

const startServer = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Database connected");

        if (NODE_ENV !== "production") {
            await seedDatabase();
        }

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (err) {
        console.error("Error starting server:", err.message);
        process.exit(1);
    }
};

startServer();