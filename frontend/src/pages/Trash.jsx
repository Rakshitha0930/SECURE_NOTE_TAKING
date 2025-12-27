"use client"

import { useState, useEffect } from "react"
import apiClient from "../services/apiClient"
import Navbar from "../components/Navbar"

const Trash = () => {
    const [notes, setNotes] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    useEffect(() => {
        fetchTrash()
    }, [])

    const fetchTrash = async () => {
        try {
            setLoading(true)
            const response = await apiClient.get("/trash")
            setNotes(response.data)
            setError("")
        } catch (err) {
            setError(err.response?.data?.message || "Failed to fetch trash")
        } finally {
            setLoading(false)
        }
    }

    const handleRestore = async (id) => {
        try {
            await apiClient.post(`/trash/restore/${id}`)
            setSuccess("Note restored successfully!")
            setTimeout(() => setSuccess(""), 3000)
            fetchTrash()
        } catch (err) {
            setError(err.response?.data?.message || "Failed to restore note")
        }
    }

    const handlePermanentDelete = async (id) => {
        if (!window.confirm("Permanently delete this note? This cannot be undone!")) return

        try {
            await apiClient.delete(`/trash/${id}`)
            setSuccess("Note permanently deleted")
            setTimeout(() => setSuccess(""), 3000)
            fetchTrash()
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete note")
        }
    }

    const handleEmptyTrash = async () => {
        if (!window.confirm("Empty entire trash? This will permanently delete all notes in trash!")) return

        try {
            await apiClient.delete("/trash/empty")
            setSuccess("Trash emptied successfully")
            setTimeout(() => setSuccess(""), 3000)
            fetchTrash()
        } catch (err) {
            setError(err.response?.data?.message || "Failed to empty trash")
        }
    }

    return (
        <>
            <Navbar />
            <div className="container">
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                    <h1>Trash</h1>
                    {notes.length > 0 && (
                        <button className="btn btn-danger" onClick={handleEmptyTrash}>
                            Empty Trash
                        </button>
                    )}
                </div>

                {error && <div className="error">{error}</div>}
                {success && <div className="success">{success}</div>}

                {loading ? (
                    <div className="loading">Loading trash...</div>
                ) : notes.length === 0 ? (
                    <div className="card">
                        <p style={{ textAlign: "center", color: "#666" }}>Trash is empty</p>
                    </div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
                        {notes.map((note) => (
                            <div key={note._id} className="card">
                                <h3 style={{ marginBottom: "10px" }}>{note.title}</h3>
                                <p style={{ color: "#666", marginBottom: "15px", whiteSpace: "pre-wrap" }}>
                                    {note.content.substring(0, 100)}
                                    {note.content.length > 100 && "..."}
                                </p>
                                <div style={{ fontSize: "12px", color: "#999", marginBottom: "10px" }}>
                                    Deleted: {new Date(note.deletedAt).toLocaleString()}
                                </div>
                                <div
                                    style={{
                                        fontSize: "12px",
                                        color: note.daysRemaining > 0 ? "#dc3545" : "#666",
                                        marginBottom: "15px",
                                        fontWeight: "bold",
                                    }}
                                >
                                    {note.daysRemaining > 0
                                        ? `Auto-delete in ${note.daysRemaining} day${note.daysRemaining !== 1 ? "s" : ""}`
                                        : "Will be deleted soon"}
                                </div>
                                <div style={{ display: "flex", gap: "10px" }}>
                                    <button className="btn btn-success" onClick={() => handleRestore(note._id)}>
                                        Restore
                                    </button>
                                    <button className="btn btn-danger" onClick={() => handlePermanentDelete(note._id)}>
                                        Delete Forever
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    )
}

export default Trash
