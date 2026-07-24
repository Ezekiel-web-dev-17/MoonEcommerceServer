import app from "./server.js";
import mongoose from "mongoose";
import { MONGO_URI, PORT } from "./config/config.js";

const startServer = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Database connected");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (err) {
        console.error("Error starting server:", err.message);
        process.exit(1);
    }
};

startServer();