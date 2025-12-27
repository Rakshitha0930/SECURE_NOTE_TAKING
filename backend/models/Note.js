const mongoose = require("mongoose")

const noteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    content: {
        type: String,
        required: true,
    },
    isPinProtected: {
        type: Boolean,
        default: false,
    },
    pin: {
        type: String,
        default: null,
    },
    pinAttempts: {
        count: { type: Number, default: 0 },
        lastAttempt: { type: Date },
        lockedUntil: { type: Date },
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
    deletedAt: {
        type: Date,
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
})

// Update timestamp on save
noteSchema.pre("save", function (next) {
    this.updatedAt = Date.now()
    next()
})

module.exports = mongoose.model("Note", noteSchema)
