"use client"

import { useState, useEffect } from "react"
import apiClient from "../services/apiClient"

const NoteModal = ({ note, onClose, onSave }) => {
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [isPinProtected, setIsPinProtected] = useState(false)
    const [pin, setPin] = useState("")
    const [confirmPin, setConfirmPin] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (note) {
            setTitle(note.title)
            setContent(note.content)
            setIsPinProtected(note.isPinProtected)
        }
    }, [note])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        if (isPinProtected && !note) {
            // Only validate PIN on creation or when changing PIN
            if (pin !== confirmPin) {
                setError("PINs do not match")
                return
            }
            if (pin.length < 4 || pin.length > 6 || !/^\d+$/.test(pin)) {
                setError("PIN must be 4-6 digits")
                return
            }
        }

        setLoading(true)

        try {
            const data = { title, content, isPinProtected }
            if (isPinProtected && pin) {
                data.pin = pin
            }

            if (note) {
                await apiClient.put(`/notes/${note._id}`, data)
            } else {
                await apiClient.post("/notes", data)
            }

            onSave()
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save note")
        } finally {
            setLoading(false)
        }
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
            <div
                className="card"
                style={{ maxWidth: "600px", width: "100%", maxHeight: "90vh", overflow: "auto" }}
                onClick={(e) => e.stopPropagation()}
            >
                <h2 style={{ marginBottom: "20px" }}>{note ? "Edit Note" : "Create Note"}</h2>

                {error && <div className="error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Title</label>
                        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>

                    <div className="form-group">
                        <label>Content</label>
                        <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={10} required />
                    </div>

                    <div className="form-group">
                        <label style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <input type="checkbox" checked={isPinProtected} onChange={(e) => setIsPinProtected(e.target.checked)} />
                            Enable PIN Protection
                        </label>
                    </div>

                    {isPinProtected && !note && (
                        <>
                            <div className="form-group">
                                <label>PIN (4-6 digits)</label>
                                <input
                                    type="password"
                                    value={pin}
                                    onChange={(e) => setPin(e.target.value)}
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
                        </>
                    )}

                    <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default NoteModal
