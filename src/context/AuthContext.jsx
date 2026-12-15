import React, { createContext, useState, useContext, useEffect } from 'react';
import { apiClient, refreshSession, setToken } from '../lib/apiClient';
import { getToken, logoutUser as logoutFromService } from '../services/authService'; 

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); 

    useEffect(() => {
        let active = true;
        localStorage.removeItem("authToken");
        const expired = () => setUser(null);
        window.addEventListener("session-ended", expired);
        const onStorage = event => {
            if (event.key === "sdSession" && !event.newValue) {
                setToken(null);
                expired();
            }
        };
        window.addEventListener("storage", onStorage);
        const verifyUser = async () => {
            try {
                if (!localStorage.getItem("sdSession")) return;
                if (!getToken()) await refreshSession();
                if (active && getToken()) {
                    const { data } = await apiClient.get("/profile");
                    if (active && getToken()) setUser(data);
                }
            } catch {
                if (active) setUser(null);
            } finally {
                if (active) setLoading(false);
            }
        };
        verifyUser();
        return () => {
            active = false;
            window.removeEventListener("session-ended", expired);
            window.removeEventListener("storage", onStorage);
        };
    }, []);

    const login = userData => setUser(userData);
    const logout = () => {
        logoutFromService().catch(() => console.warn("Server logout unavailable"));
        setUser(null);
    };

    const value = { user, login, logout, loading };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};