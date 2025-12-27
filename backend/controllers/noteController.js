const Note = require("../models/Note")
const bcrypt = require("bcryptjs")

// @desc    Get all notes for logged-in user (excluding deleted)
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res) => {
    try {
        const notes = await Note.find({
            userId: req.user._id,
            isDeleted: false,
        }).sort({ updatedAt: -1 })

        res.json(notes)
    } catch (error) {
        console.error("Get notes error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private
const getNoteById = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id)

        if (!note) {
            return res.status(404).json({ message: "Note not found" })
        }

        // Check ownership
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to access this note" })
        }

        // Check if deleted
        if (note.isDeleted) {
            return res.status(404).json({ message: "Note has been deleted" })
        }

        res.json(note)
    } catch (error) {
        console.error("Get note error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Create new note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res) => {
    try {
        const { title, content, isPinProtected, pin } = req.body

        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required" })
        }

        // If PIN protection is enabled, validate and hash PIN
        let hashedPin = null
        if (isPinProtected) {
            if (!pin || pin.length < 4 || pin.length > 6) {
                return res.status(400).json({ message: "PIN must be 4-6 digits" })
            }
            if (!/^\d+$/.test(pin)) {
                return res.status(400).json({ message: "PIN must contain only digits" })
            }
            const salt = await bcrypt.genSalt(10)
            hashedPin = await bcrypt.hash(pin, salt)
        }

        const note = await Note.create({
            userId: req.user._id,
            title,
            content,
            isPinProtected: isPinProtected || false,
            pin: hashedPin,
        })

        res.status(201).json(note)
    } catch (error) {
        console.error("Create note error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Update note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id)

        if (!note) {
            return res.status(404).json({ message: "Note not found" })
        }

        // Check ownership
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to update this note" })
        }

        // Check if deleted
        if (note.isDeleted) {
            return res.status(400).json({ message: "Cannot update deleted note" })
        }

        const { title, content, isPinProtected, pin } = req.body

        // Update fields
        if (title !== undefined) note.title = title
        if (content !== undefined) note.content = content

        // Handle PIN protection update
        if (isPinProtected !== undefined) {
            note.isPinProtected = isPinProtected

            if (isPinProtected && pin) {
                if (pin.length < 4 || pin.length > 6 || !/^\d+$/.test(pin)) {
                    return res.status(400).json({ message: "PIN must be 4-6 digits" })
                }
                const salt = await bcrypt.genSalt(10)
                note.pin = await bcrypt.hash(pin, salt)
                note.pinAttempts = { count: 0, lastAttempt: null, lockedUntil: null }
            } else if (!isPinProtected) {
                note.pin = null
                note.pinAttempts = { count: 0, lastAttempt: null, lockedUntil: null }
            }
        }

        await note.save()

        res.json(note)
    } catch (error) {
        console.error("Update note error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Delete note (move to trash)
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id)

        if (!note) {
            return res.status(404).json({ message: "Note not found" })
        }

        // Check ownership
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this note" })
        }

        // Move to trash instead of deleting
        note.isDeleted = true
        note.deletedAt = Date.now()
        await note.save()

        res.json({ message: "Note moved to trash" })
    } catch (error) {
        console.error("Delete note error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

module.exports = {
    getNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote,
}
