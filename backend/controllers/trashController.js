const Note = require("../models/Note")

// @desc    Get all deleted notes (trash)
// @route   GET /api/trash
// @access  Private
const getTrashNotes = async (req, res) => {
    try {
        const notes = await Note.find({
            userId: req.user._id,
            isDeleted: true,
        }).sort({ deletedAt: -1 })

        // Calculate days remaining for each note
        const notesWithDaysRemaining = notes.map((note) => {
            const deletedDate = new Date(note.deletedAt)
            const expiryDate = new Date(deletedDate.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days
            const now = new Date()
            const daysRemaining = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24))

            return {
                ...note.toObject(),
                daysRemaining: Math.max(0, daysRemaining),
                permanentDeleteDate: expiryDate,
            }
        })

        res.json(notesWithDaysRemaining)
    } catch (error) {
        console.error("Get trash error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Restore note from trash
// @route   POST /api/trash/restore/:id
// @access  Private
const restoreNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id)

        if (!note) {
            return res.status(404).json({ message: "Note not found" })
        }

        // Check ownership
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" })
        }

        if (!note.isDeleted) {
            return res.status(400).json({ message: "Note is not in trash" })
        }

        // Check if recovery window has expired (7 days)
        const deletedDate = new Date(note.deletedAt)
        const expiryDate = new Date(deletedDate.getTime() + 7 * 24 * 60 * 60 * 1000)
        const now = new Date()

        if (now > expiryDate) {
            return res.status(400).json({ message: "Recovery window has expired (7 days)" })
        }

        // Restore note
        note.isDeleted = false
        note.deletedAt = null
        await note.save()

        res.json({ message: "Note restored successfully", note })
    } catch (error) {
        console.error("Restore note error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Permanently delete note from trash
// @route   DELETE /api/trash/:id
// @access  Private
const permanentlyDeleteNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id)

        if (!note) {
            return res.status(404).json({ message: "Note not found" })
        }

        // Check ownership
        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" })
        }

        if (!note.isDeleted) {
            return res.status(400).json({ message: "Note must be in trash to permanently delete" })
        }

        // Permanently delete
        await Note.findByIdAndDelete(req.params.id)

        res.json({ message: "Note permanently deleted" })
    } catch (error) {
        console.error("Permanent delete error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

// @desc    Empty entire trash (delete all)
// @route   DELETE /api/trash/empty
// @access  Private
const emptyTrash = async (req, res) => {
    try {
        const result = await Note.deleteMany({
            userId: req.user._id,
            isDeleted: true,
        })

        res.json({
            message: `Trash emptied. ${result.deletedCount} note(s) permanently deleted.`,
            deletedCount: result.deletedCount,
        })
    } catch (error) {
        console.error("Empty trash error:", error)
        res.status(500).json({ message: "Server error" })
    }
}

module.exports = {
    getTrashNotes,
    restoreNote,
    permanentlyDeleteNote,
    emptyTrash,
}
