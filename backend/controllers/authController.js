const User = require("../models/User")
const LoginHistory = require("../models/LoginHistory")
const jwt = require("jsonwebtoken")
const UAParser = require("ua-parser-js")
const { sendBruteForceAlert } = require("../utils/emailService")

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || "30d",
    })
}

// Parse device info from user agent
const parseDeviceInfo = (userAgent) => {
    const parser = new UAParser(userAgent)
    const result = parser.getResult()

    return {
        browser: `${result.browser.name || "Unknown"} ${result.browser.version || ""}`.trim(),
        deviceName: result.device.model || result.os.name || "Unknown Device",
    }
}

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Please provide all fields" })
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" })
        }

        // Check if user exists
        const userExists = await User.findOne({ email })
        if (userExists) {
            return res.status(400).json({ message: "User already exists" })
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password, // Will be hashed by pre-save hook
        })

        if (user) {
            // Record login history
            const deviceInfo = parseDeviceInfo(req.headers["user-agent"] || "")
            await LoginHistory.create({
                userId: user._id,
                ipAddress: req.ip || req.connection.remoteAddress || "Unknown",
                userAgent: req.headers["user-agent"] || "Unknown",
                browser: deviceInfo.browser,
                deviceName: deviceInfo.deviceName,
                location: "Unknown", // Can be enhanced with IP geolocation service
                success: true,
            })

            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id),
            })
        } else {
            res.status(400).json({ message: "Invalid user data" })
        }
    } catch (error) {
        console.error("Register error:", error)
        res.status(500).json({ message: "Server error during registration" })
    }
}

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        // Validation
        if (!email || !password) {
            return res.status(400).json({ message: "Please provide email and password" })
        }

        // Find user
        const user = await User.findOne({ email })

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" })
        }

        // Check if account is locked
        if (user.failedLoginAttempts.lockedUntil && user.failedLoginAttempts.lockedUntil > Date.now()) {
            const remainingTime = Math.ceil((user.failedLoginAttempts.lockedUntil - Date.now()) / 1000 / 60)
            return res.status(423).json({
                message: `Account is locked. Please try again in ${remainingTime} minutes.`,
                lockedUntil: user.failedLoginAttempts.lockedUntil,
            })
        }

        // Check password
        const isMatch = await user.matchPassword(password)

        if (!isMatch) {
            // Increment failed attempts
            user.failedLoginAttempts.count += 1
            user.failedLoginAttempts.lastAttempt = Date.now()

            // Lock account after 20 failed attempts
            if (user.failedLoginAttempts.count >= 20) {
                user.failedLoginAttempts.lockedUntil = new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
                await user.save()

                // Send alert email
                await sendBruteForceAlert(user.email, "login")

                return res.status(423).json({
                    message: "Too many failed attempts. Account locked for 30 minutes. An alert email has been sent.",
                    lockedUntil: user.failedLoginAttempts.lockedUntil,
                })
            }

            await user.save()

            // Record failed login
            const deviceInfo = parseDeviceInfo(req.headers["user-agent"] || "")
            await LoginHistory.create({
                userId: user._id,
                ipAddress: req.ip || req.connection.remoteAddress || "Unknown",
                userAgent: req.headers["user-agent"] || "Unknown",
                browser: deviceInfo.browser,
                deviceName: deviceInfo.deviceName,
                location: "Unknown",
                success: false,
            })

            return res.status(401).json({
                message: `Invalid credentials. ${20 - user.failedLoginAttempts.count} attempts remaining.`,
            })
        }

        // Successful login - reset failed attempts
        user.failedLoginAttempts.count = 0
        user.failedLoginAttempts.lockedUntil = null
        await user.save()

        // Record successful login
        const deviceInfo = parseDeviceInfo(req.headers["user-agent"] || "")
        await LoginHistory.create({
            userId: user._id,
            ipAddress: req.ip || req.connection.remoteAddress || "Unknown",
            userAgent: req.headers["user-agent"] || "Unknown",
            browser: deviceInfo.browser,
            deviceName: deviceInfo.deviceName,
            location: "Unknown",
            success: true,
        })

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id),
        })
    } catch (error) {
        console.error("Login error:", error)
        res.status(500).json({ message: "Server error during login" })
    }
}

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password")
        res.json(user)
    } catch (error) {
        console.error("Get profile error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Get login history
// @route   GET /api/auth/login-history
// @access  Private
const getLoginHistory = async (req, res) => {
    try {
        const history = await LoginHistory.find({ userId: req.user._id }).sort({ loginTime: -1 }).limit(50)

        res.json(history)
    } catch (error) {
        console.error("Get login history error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

module.exports = {
    registerUser,
    loginUser,
    getMe,
    getLoginHistory,
}
