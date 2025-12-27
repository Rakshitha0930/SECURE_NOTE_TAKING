const nodemailer = require("nodemailer")

// Configure email transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
})

// Send PIN reset email
const sendPinResetEmail = async (userEmail, resetToken, noteId) => {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-pin/${noteId}/${resetToken}`

    const mailOptions = {
        from: `"Secure Notes" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: "PIN Reset Request - Secure Notes App",
        html: `
      <h2>PIN Reset Request</h2>
      <p>You requested to reset your note PIN. Click the link below to reset it:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Reset PIN</a>
      <p><strong>This link will expire in 15 minutes.</strong></p>
      <p>If you didn't request this, please ignore this email.</p>
    `,
    }

    try {
        await transporter.sendMail(mailOptions)
        return { success: true }
    } catch (error) {
        console.error("Email send error:", error)
        return { success: false, error: error.message }
    }
}

// Send brute force alert email
const sendBruteForceAlert = async (userEmail, type) => {
    const mailOptions = {
        from: `"Secure Notes Security" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: "Security Alert - Multiple Failed Attempts",
        html: `
      <h2>Security Alert</h2>
      <p><strong>Warning:</strong> We detected 20 failed ${type} attempts on your account.</p>
      <p>Your account has been temporarily locked for 30 minutes as a security measure.</p>
      <p>If this wasn't you, please secure your account immediately.</p>
      <p>Time: ${new Date().toLocaleString()}</p>
    `,
    }

    try {
        await transporter.sendMail(mailOptions)
        return { success: true }
    } catch (error) {
        console.error("Alert email error:", error)
        return { success: false, error: error.message }
    }
}

module.exports = { sendPinResetEmail, sendBruteForceAlert }
