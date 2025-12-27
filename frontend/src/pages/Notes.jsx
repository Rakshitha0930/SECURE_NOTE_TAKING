"use client"

import { useState, useEffect } from "react"
import apiClient from "../services/apiClient"
import Navbar from "../components/Navbar"
import NoteModal from "../components/NoteModal"
import PinModal from "../components/PinModal"

const Notes = () => {
    const [notes, setNotes] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [showModal, setShowModal] = useState(false)
    const [editingNote, setEditingNote] = useState(null)
    const [selectedNote, setSelectedNote] = useState(null)
    const [showPinModal, setShowPinModal] = useState(false)

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            setLoading(true)
            const response = await apiClient.get("notes")
            setNotes(response.data)
            setError("")
        } catch (err) {
            setError(err.response?.data?.message || "Failed to fetch notes")
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = () => {
        setEditingNote(null)
        setShowModal(true)
    }

    const handleEdit = (note) => {
        if (note.isPinProtected) {
            setSelectedNote(note)
            setShowPinModal(true)
        } else {
            setEditingNote(note)
            setShowModal(true)
        }
    }

    const handlePinVerified = () => {
        setEditingNote(selectedNote)
        setShowPinModal(false)
        setShowModal(true)
        setSelectedNote(null)
    }

    const handleDelete = async (id) => {
        if (!window.confirm("Move this note to trash?")) return

        try {
            await apiClient.delete(`notes/${id}`)
            fetchNotes()
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete note")
        }
    }

    const handleSave = async () => {
        setShowModal(false)
        await fetchNotes()
    }

    return (
        <>
            <Navbar />
            <div className="container">
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                    <h1>My Notes</h1>
                    <button className="btn btn-primary" onClick={handleCreate}>
                        + New Note
                    </button>
                </div>

                {error && <div className="error">{error}</div>}

                {loading ? (
                    <div className="loading">Loading notes...</div>
                ) : notes.length === 0 ? (
                    <div className="card">
                        <p style={{ textAlign: "center", color: "#666" }}>No notes yet. Create your first note!</p>
                    </div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
                        {notes.map((note) => (
                            <div key={note._id} className="card" style={{ position: "relative" }}>
                                {note.isPinProtected && (
                                    <span
                                        style={{
                                            position: "absolute",
                                            top: "10px",
                                            right: "10px",
                                            background: "#ffc107",
                                            padding: "3px 8px",
                                            borderRadius: "3px",
                                            fontSize: "12px",
                                        }}
                                    >
                                        🔒 PIN Protected
                                    </span>
                                )}
                                <h3 style={{ marginBottom: "10px" }}>{note.title}</h3>
                                <p style={{ color: "#666", marginBottom: "15px", whiteSpace: "pre-wrap" }}>
                                    {note.content.substring(0, 100)}
                                    {note.content.length > 100 && "..."}
                                </p>
                                <div style={{ fontSize: "12px", color: "#999", marginBottom: "15px" }}>
                                    {new Date(note.updatedAt).toLocaleString()}
                                </div>
                                <div style={{ display: "flex", gap: "10px" }}>
                                    <button className="btn btn-primary" onClick={() => handleEdit(note)}>
                                        Edit
                                    </button>
                                    <button className="btn btn-danger" onClick={() => handleDelete(note._id)}>
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {showModal && <NoteModal note={editingNote} onClose={() => setShowModal(false)} onSave={handleSave} />}

                {showPinModal && selectedNote && (
                    <PinModal
                        noteId={selectedNote._id}
                        onClose={() => {
                            setShowPinModal(false)
                            setSelectedNote(null)
                        }}
                        onVerified={handlePinVerified}
                    />
                )}
            </div>
        </>
    )
}

export default Notes
