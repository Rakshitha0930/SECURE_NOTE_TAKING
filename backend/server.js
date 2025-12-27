import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import pinRoutes from "./routes/pinRoutes.js";
import trashRoutes from "./routes/trashRoutes.js";

dotenv.config();

// Connect to MongoDB
await mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB Connected ✔"))
    .catch(err => {
        console.error("DB Connection Failed ❌", err);
        process.exit(1);
    });

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.set("trust proxy", true);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/pin", pinRoutes);
app.use("/api/trash", trashRoutes);

app.get("/", (req, res) => {
    res.json({ message: "Secure Notes API is running 🚀" });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
