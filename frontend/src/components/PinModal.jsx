"use client"

import { useState } from "react"
import apiClient from "../services/apiClient"

const PinModal = ({ noteId, onClose, onVerified }) => {
    const [pin, setPin] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [showResetOption, setShowResetOption] = useState(false)
    const [resetSuccess, setResetSuccess] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)

        try {
            await apiClient.post(`/pin/verify/${noteId}`, { pin })
            onVerified()
        } catch (err) {
            const message = err.response?.data?.message || "Incorrect PIN"
            setError(message)
            if (err.response?.status === 423) {
                setShowResetOption(true)
            }
        } finally {
            setLoading(false)
        }
    }

    const handleResetRequest = async () => {
        try {
            await apiClient.post(`/pin/reset-request/${noteId}`)
            setResetSuccess(true)
            setTimeout(() => {
                onClose()
            }, 3000)
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send reset email")
        }
    }

    if (resetSuccess) {
        return (
            <div
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: "rgba(0,0,0,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 1000,
                }}
            >
                <div className="card" style={{ maxWidth: "400px" }}>
                    <div className="success">PIN reset link sent to your email! Check your inbox.</div>
                </div>
            </div>
        )
    }

    return (
        <div
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1000,
            }}
            onClick={onClose}
        >
            <div className="card" style={{ maxWidth: "400px", width: "100%" }} onClick={(e) => e.stopPropagation()}>
                <h2 style={{ marginBottom: "20px" }}>Enter PIN</h2>

                {error && <div className="error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>PIN</label>
                        <input
                            type="password"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            maxLength={6}
                            pattern="\d*"
                            autoFocus
                            required
                        />
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? "Verifying..." : "Verify"}
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                    </div>
                </form>

                {showResetOption && (
                    <div style={{ marginTop: "20px", paddingTop: "20px", borderTop: "1px solid #ddd" }}>
                        <p style={{ marginBottom: "10px", fontSize: "14px" }}>Forgot your PIN?</p>
                        <button className="btn btn-secondary" onClick={handleResetRequest}>
                            Send Reset Link via Email
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default PinModal
