const mongoose = require("mongoose")

const loginHistorySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    ipAddress: {
        type: String,
        required: true,
    },
    userAgent: {
        type: String,
        required: true,
    },
    deviceName: {
        type: String,
        default: "Unknown Device",
    },
    browser: {
        type: String,
        default: "Unknown Browser",
    },
    location: {
        type: String,
        default: "Unknown",
    },
    loginTime: {
        type: Date,
        default: Date.now,
    },
    success: {
        type: Boolean,
        default: true,
    },
})

module.exports = mongoose.model("LoginHistory", loginHistorySchema)
