"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../lib/api";
import { useRouter } from "next/navigation";

interface User {
    email: string;
    full_name?: string;
}

interface AuthContextType {
    user: User | null;
    login: (token: string) => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            // In a real app, verify token validity with backend here
            // For now, we decode or just assume valid if it exists, 
            // but ideally we fetch user profile
            // api.get("/users/me").then(res => setUser(res.data)).catch(() => logout());
            // For this step, we'll just set a dummy user or decode if needed, 
            // but let's assume we handle it simpler for now.
            setUser({ email: "user@example.com" }); // Placeholder until /me is implemented
        }
        setIsLoading(false);
    }, []);

    const login = (token: string) => {
        localStorage.setItem("token", token);
        setUser({ email: "user@example.com" }); // Replace with real fetch
        router.push("/dashboard");
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
        router.push("/login");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
