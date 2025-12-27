"use client"

import { useContext } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { AuthContext } from "../context/AuthContext"

const Navbar = () => {
    const { user, logout } = useContext(AuthContext)
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = () => {
        logout()
        navigate("/login")
    }

    const isActive = (path) => location.pathname === path

    return (
        <nav
            style={{
                background: "#007bff",
                padding: "15px 20px",
                color: "white",
                marginBottom: "20px",
            }}
        >
            <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
                    <h2 style={{ margin: 0 }}>Secure Notes</h2>
                    <div style={{ display: "flex", gap: "15px" }}>
                        <Link
                            to="/notes"
                            style={{
                                color: "white",
                                textDecoration: "none",
                                fontWeight: isActive("/notes") ? "bold" : "normal",
                            }}
                        >
                            Notes
                        </Link>
                        <Link
                            to="/trash"
                            style={{
                                color: "white",
                                textDecoration: "none",
                                fontWeight: isActive("/trash") ? "bold" : "normal",
                            }}
                        >
                            Trash
                        </Link>
                        <Link
                            to="/login-history"
                            style={{
                                color: "white",
                                textDecoration: "none",
                                fontWeight: isActive("/login-history") ? "bold" : "normal",
                            }}
                        >
                            Login History
                        </Link>
                    </div>
                </div>

                <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
                    <span>Welcome, {user?.name}</span>
                    <button onClick={handleLogout} className="btn btn-secondary">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
