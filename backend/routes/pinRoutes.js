const express = require("express")
const router = express.Router()
const { verifyPin, requestPinReset, resetPin } = require("../controllers/pinController")
const { protect } = require("../middleware/authMiddleware")
const { pinLimiter } = require("../middleware/loginRateLimiter")

router.post("/verify/:noteId", protect, pinLimiter, verifyPin)
router.post("/reset-request/:noteId", protect, requestPinReset)
router.post("/reset/:noteId/:token", resetPin) // Public but requires token

module.exports = router
