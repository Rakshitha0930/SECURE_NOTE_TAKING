const rateLimit = require("express-rate-limit")

// Rate limiter for login attempts
const loginLimiter = rateLimit({
    windowMs: 30 * 60 * 1000, // 30 minutes
    max: 20, // Limit each IP to 20 requests per windowMs
    message: "Too many login attempts from this IP, please try again after 30 minutes",
    standardHeaders: true,
    legacyHeaders: false,
})

// Rate limiter for PIN verification
const pinLimiter = rateLimit({
    windowMs: 30 * 60 * 1000, // 30 minutes
    max: 20,
    message: "Too many PIN attempts, please try again after 30 minutes",
    standardHeaders: true,
    legacyHeaders: false,
})

module.exports = { loginLimiter, pinLimiter }
