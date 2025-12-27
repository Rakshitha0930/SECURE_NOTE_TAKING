const cron = require("node-cron")
const Note = require("../models/Note")

// Schedule auto-delete of notes in trash after 7 days
const scheduleTrashCleanup = () => {
    // Run every day at midnight
    cron.schedule("0 0 * * *", async () => {
        try {
            const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

            const result = await Note.deleteMany({
                isDeleted: true,
                deletedAt: { $lte: sevenDaysAgo },
            })

            console.log(`[SCHEDULER] Deleted ${result.deletedCount} notes from trash (older than 7 days)`)
        } catch (error) {
            console.error("[SCHEDULER] Error in trash cleanup:", error)
        }
    })

    console.log("[SCHEDULER] Trash cleanup scheduled (runs daily at midnight)")
}

module.exports = { scheduleTrashCleanup }
