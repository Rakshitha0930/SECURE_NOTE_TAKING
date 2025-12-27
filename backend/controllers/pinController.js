const Note = require("../models/Note")
const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const { sendPinResetEmail, sendBruteForceAlert } = require("../utils/emailService")

// @desc    Verify PIN for a note
// @route   POST /api/pin/verify/:noteId
// @access  Private
const verifyPin = async (req, res) => {
    try {
        const { pin } = req.body
        const noteId = req.params.noteId

        if (!pin) {
            return res.status(400).json({ message: "PIN is required" })
        }

        const note = await Note.findById(noteId)

        if (!note) {
            return res.status(404).json({ message: "Note not found" })
        }

        // Check ownership
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" })
        }

        if (!note.isPinProtected || !note.pin) {
            return res.status(400).json({ message: "This note is not PIN protected" })
        }

        // Check if PIN is locked
        if (note.pinAttempts.lockedUntil && note.pinAttempts.lockedUntil > Date.now()) {
            const remainingTime = Math.ceil((note.pinAttempts.lockedUntil - Date.now()) / 1000 / 60)
            return res.status(423).json({
                message: `PIN entry is locked. Try again in ${remainingTime} minutes.`,
                lockedUntil: note.pinAttempts.lockedUntil,
            })
        }

        // Verify PIN
        const isPinValid = await bcrypt.compare(pin, note.pin)

        if (!isPinValid) {
            // Increment failed attempts
            note.pinAttempts.count += 1
            note.pinAttempts.lastAttempt = Date.now()

            // Lock after 20 failed attempts
            if (note.pinAttempts.count >= 20) {
                note.pinAttempts.lockedUntil = new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
                await note.save()

                // Send alert email
                const user = await User.findById(req.user._id)
                await sendBruteForceAlert(user.email, "PIN")

                return res.status(423).json({
                    message: "Too many failed PIN attempts. PIN locked for 30 minutes. An alert email has been sent.",
                    lockedUntil: note.pinAttempts.lockedUntil,
                })
            }

            await note.save()

            return res.status(401).json({
                message: `Incorrect PIN. ${20 - note.pinAttempts.count} attempts remaining.`,
                attemptsRemaining: 20 - note.pinAttempts.count,
            })
        }

        // Successful PIN verification - reset attempts
        note.pinAttempts.count = 0
        note.pinAttempts.lockedUntil = null
        await note.save()

        res.json({
            message: "PIN verified successfully",
            note: note,
        })
    } catch (error) {
        console.error("Verify PIN error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Request PIN reset (send email)
// @route   POST /api/pin/reset-request/:noteId
// @access  Private
const requestPinReset = async (req, res) => {
    try {
        const noteId = req.params.noteId

        const note = await Note.findById(noteId)

        if (!note) {
            return res.status(404).json({ message: "Note not found" })
        }

        // Check ownership
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" })
        }

        if (!note.isPinProtected) {
            return res.status(400).json({ message: "This note is not PIN protected" })
        }

        // Generate reset token (expires in 15 minutes)
        const resetToken = jwt.sign({ noteId: note._id, userId: req.user._id }, process.env.JWT_SECRET, {
            expiresIn: "15m",
        })

        // Send email
        const user = await User.findById(req.user._id)
        const emailResult = await sendPinResetEmail(user.email, resetToken, noteId)

        if (!emailResult.success) {
            return res.status(500).json({ message: "Failed to send reset email" })
        }

        res.json({
            message: "PIN reset link has been sent to your email. It will expire in 15 minutes.",
        })
    } catch (error) {
        console.error("Request PIN reset error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Reset PIN using token
// @route   POST /api/pin/reset/:noteId/:token
// @access  Public (but requires valid token)
const resetPin = async (req, res) => {
    try {
        const { noteId, token } = req.params
        const { newPin } = req.body

        if (!newPin) {
            return res.status(400).json({ message: "New PIN is required" })
        }

        if (newPin.length < 4 || newPin.length > 6 || !/^\d+$/.test(newPin)) {
            return res.status(400).json({ message: "PIN must be 4-6 digits" })
        }

        // Verify token
        let decoded
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET)
        } catch (error) {
            return res.status(401).json({ message: "Invalid or expired reset link" })
        }

        // Verify note ID matches
        if (decoded.noteId !== noteId) {
            return res.status(401).json({ message: "Invalid reset link" })
        }

        const note = await Note.findById(noteId)

        if (!note) {
            return res.status(404).json({ message: "Note not found" })
        }

        // Verify user ID matches
        if (note.userId.toString() !== decoded.userId) {
            return res.status(403).json({ message: "Not authorized" })
        }

        // Hash new PIN and update
        const salt = await bcrypt.genSalt(10)
        note.pin = await bcrypt.hash(newPin, salt)
        note.pinAttempts = { count: 0, lastAttempt: null, lockedUntil: null }
        await note.save()

        res.json({ message: "PIN reset successfully" })
    } catch (error) {
        console.error("Reset PIN error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

module.exports = {
    verifyPin,
    requestPinReset,
    resetPin,
}
