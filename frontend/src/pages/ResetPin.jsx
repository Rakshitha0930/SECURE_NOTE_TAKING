"use client"

import { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import apiClient from "../services/apiClient.js"

const ResetPin = () => {
    const [newPin, setNewPin] = useState("")
    const [confirmPin, setConfirmPin] = useState("")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState(false)
    const [loading, setLoading] = useState(false)

    const { noteId, token } = useParams()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        if (newPin !== confirmPin) {
            setError("PINs do not match")
            return
        }

        if (newPin.length < 4 || newPin.length > 6 || !/^\d+$/.test(newPin)) {
            setError("PIN must be 4-6 digits")
            return
        }

        setLoading(true)

        try {
            await apiClient.post(`/pin/reset/${noteId}/${token}`, { newPin })
            setSuccess(true)
            setTimeout(() => {
                navigate("/login")
            }, 3000)
        } catch (err) {
            setError(err.response?.data?.message || "Failed to reset PIN")
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="container">
                <div style={{ maxWidth: "400px", margin: "50px auto" }}>
                    <div className="card">
                        <div className="success">PIN reset successfully! Redirecting to login...</div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="container">
            <div style={{ maxWidth: "400px", margin: "50px auto" }}>
                <div className="card">
                    <h1 style={{ marginBottom: "20px", textAlign: "center" }}>Reset Note PIN</h1>

                    {error && <div className="error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>New PIN (4-6 digits)</label>
                            <input
                                type="password"
                                value={newPin}
                                onChange={(e) => setNewPin(e.target.value)}
                                maxLength={6}
                                pattern="\d*"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Confirm PIN</label>
                            <input
                                type="password"
                                value={confirmPin}
                                onChange={(e) => setConfirmPin(e.target.value)}
                                maxLength={6}
                                pattern="\d*"
                                required
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
                            {loading ? "Resetting..." : "Reset PIN"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default ResetPin
