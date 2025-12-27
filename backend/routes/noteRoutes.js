const express = require("express")
const router = express.Router()
const { getNotes, getNoteById, createNote, updateNote, deleteNote } = require("../controllers/noteController")
const { protect } = require("../middleware/authMiddleware")
const { body } = require("express-validator")

// Validation
const noteValidation = [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("content").trim().notEmpty().withMessage("Content is required"),
]

router.get("/", protect, getNotes)
router.get("/:id", protect, getNoteById)
router.post("/", protect, noteValidation, createNote)
router.put("/:id", protect, updateNote)
router.delete("/:id", protect, deleteNote)

module.exports = router
