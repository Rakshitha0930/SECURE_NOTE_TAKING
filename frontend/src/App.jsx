"use client"

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthProvider";  // ✔ keep this
import { AuthContext } from "./context/AuthContext.js";     // ✔ import context separately

import apiClient from "./services/apiClient.js";

import Login from "./pages/Login"
import Signup from "./pages/Signup"
import Notes from "./pages/Notes"
import Trash from "./pages/Trash"
import LoginHistory from "./pages/LoginHistory"
import ResetPin from "./pages/ResetPin"

const PrivateRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext)

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return user ? children : <Navigate to="/login" />
}

const PublicRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext)

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return !user ? children : <Navigate to="/notes" />
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/notes" element={<PrivateRoute><Notes /></PrivateRoute>} />
          <Route path="/trash" element={<PrivateRoute><Trash /></PrivateRoute>} />
          <Route path="/login-history" element={<PrivateRoute><LoginHistory /></PrivateRoute>} />
          <Route path="/reset-pin/:noteId/:token" element={<ResetPin />} />
          <Route path="/" element={<Navigate to="/notes" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App
