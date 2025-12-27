import express from "express";
import User from "../models/User.js";
import LoginHistory from "../models/LoginHistory.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Register ✔
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password)
            return res.status(400).json({ message: "All fields are required" });

        const exists = await User.findOne({ email });
        if (exists) return res.status(409).json({ message: "User already exists" });

        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashed });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRE,
        });

        res.json({ token, name: user.name, email: user.email, id: user._id });
    } catch (err) {
        console.error("🔥 Register error:", err);
        res.status(500).json({ message: "Failed to register" });
    }
});

// Login ✔
router.post("/login", async (req, res) => {
    try {
        const { email, password, userAgent } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        const match = await bcrypt.compare(password, user.password);
        const loginSuccess = match;

        await LoginHistory.create({
            userId: user._id,
            ipAddress: req.ip,
            userAgent: userAgent || req.headers["user-agent"],
            deviceName: "Lenovo Laptop",
            browser: req.headers["user-agent"].split(" ")[0],
            location: "India",
            success: loginSuccess,
        });

        if (!match) return res.status(401).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRE,
        });

        res.json({ token, name: user.name, email: user.email, id: user._id });
    } catch (err) {
        console.error("🔥 Login error:", err);
        res.status(500).json({ message: "Failed to login" });
    }
});

// Login History Route ✔
router.get("/login-history", protect, async (req, res) => {
    try {
        const history = await LoginHistory.find({ userId: req.user.id }).sort({ loginTime: -1 });
        res.json(history);
    } catch (err) {
        console.error("🔥 Login history error:", err);
        res.status(500).json({ message: "Failed to fetch login history" });
    }
});

export default router;
