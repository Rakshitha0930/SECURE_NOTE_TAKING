"use client";

import { createContext, useState, useEffect } from "react";
import apiClient from "../services/apiClient.js";
import { AuthContext } from "./AuthContext.js";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const userData = localStorage.getItem("user");

        if (token && userData) {
            const parsed = JSON.parse(userData);
            setTimeout(() => setUser(parsed), 0);
        }

        setTimeout(() => setLoading(false), 0);
    }, []);

    const register = async (name, email, password) => {
        const res = await apiClient.post("/auth/register", { name, email, password });
        const { token, ...userData } = res.data;
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
        return res.data;
    };


    const login = async (email, password) => {
        const res = await apiClient.post("/auth/login", { email, password });
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify({
            id: res.data.id,
            name: res.data.name,
            email: res.data.email
        }));
        setUser({ id: res.data.id, name: res.data.name, email: res.data.email });
        return res.data;
    };



    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, register, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;