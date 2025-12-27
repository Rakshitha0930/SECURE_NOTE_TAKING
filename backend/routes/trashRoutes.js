const express = require("express")
const router = express.Router()
const { getTrashNotes, restoreNote, permanentlyDeleteNote, emptyTrash } = require("../controllers/trashController")
const { protect } = require("../middleware/authMiddleware")

router.get("/", protect, getTrashNotes)
router.post("/restore/:id", protect, restoreNote)
router.delete("/empty", protect, emptyTrash)
router.delete("/:id", protect, permanentlyDeleteNote)

module.exports = router
