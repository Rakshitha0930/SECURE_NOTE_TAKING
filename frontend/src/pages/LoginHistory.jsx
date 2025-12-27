"use client"

import { useState, useEffect } from "react"
import apiClient from "../services/apiClient.js"
import Navbar from "../components/Navbar"

const LoginHistory = () => {
    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        fetchHistory()
    }, [])

    const fetchHistory = async () => {
        try {
            setLoading(true)
            const response = await apiClient.get("auth/login-history")
            setHistory(response.data)
            setError("")
        } catch (err) {
            setError(err.response?.data?.message || "Failed to fetch login history")
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <Navbar />
            <div className="container">
                <h1 style={{ marginBottom: "20px" }}>Login History</h1>

                {error && <div className="error">{error}</div>}

                {loading ? (
                    <div className="loading">Loading history...</div>
                ) : history.length === 0 ? (
                    <div className="card">
                        <p style={{ textAlign: "center", color: "#666" }}>No login history yet</p>
                    </div>
                ) : (
                    <div className="card">
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                                <tr style={{ borderBottom: "2px solid #ddd" }}>
                                    <th style={{ padding: "12px", textAlign: "left" }}>Date & Time</th>
                                    <th style={{ padding: "12px", textAlign: "left" }}>Device</th>
                                    <th style={{ padding: "12px", textAlign: "left" }}>Browser</th>
                                    <th style={{ padding: "12px", textAlign: "left" }}>IP Address</th>
                                    <th style={{ padding: "12px", textAlign: "left" }}>Location</th>
                                    <th style={{ padding: "12px", textAlign: "left" }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map((entry) => (
                                    <tr key={entry._id} style={{ borderBottom: "1px solid #eee" }}>
                                        <td style={{ padding: "12px" }}>{new Date(entry.loginTime).toLocaleString()}</td>
                                        <td style={{ padding: "12px" }}>{entry.deviceName}</td>
                                        <td style={{ padding: "12px" }}>{entry.browser}</td>
                                        <td style={{ padding: "12px" }}>{entry.ipAddress}</td>
                                        <td style={{ padding: "12px" }}>{entry.location}</td>
                                        <td style={{ padding: "12px" }}>
                                            <span
                                                style={{
                                                    padding: "4px 8px",
                                                    borderRadius: "4px",
                                                    background: entry.success ? "#d4edda" : "#f8d7da",
                                                    color: entry.success ? "#155724" : "#721c24",
                                                    fontSize: "12px",
                                                }}
                                            >
                                                {entry.success ? "Success" : "Failed"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    )
}

export default LoginHistory
