import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockAuth, mockDb } from '../services/mockStorage';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            return mockAuth.getCurrentUser();
        } catch (e) {
            console.error("Failed to load user from storage", e);
            return null;
        }
    });
    const [loading, setLoading] = useState(false);
    const [activeMembers, setActiveMembers] = useState(1);

    // Initial session sync
    useEffect(() => {
        try {
            const savedUser = mockAuth.getCurrentUser();
            if (savedUser && !user) {
                setUser(savedUser);
            }
        } catch (e) {
            console.error("Auth sync failed", e);
        }
    }, []);

    // Heartbeat and Session Subscription
    useEffect(() => {
        if (user?.familyId) {
            const currentSessionId = Math.random().toString(36).substr(2, 9);

            // Start my own heartbeat
            const stopHeartbeat = mockDb.startHeartbeat(user.familyId, user.id, currentSessionId);

            // Subscribe to others' heartbeats
            const unsubscribe = mockDb.subscribeToSessions(user.familyId, currentSessionId, (othersCount) => {
                // Total active members = others found in storage + 1 (myself)
                setActiveMembers(othersCount + 1);
            });

            return () => {
                stopHeartbeat();
                unsubscribe();
            };
        }
    }, [user]);

    const login = async (email, password) => {
        const user = await mockAuth.login(email, password);
        setUser(user);
        return user;
    };

    const signup = async (email, password, name) => {
        const user = await mockAuth.signup(email, password, name);
        setUser(user);
        return user;
    };

    const logout = () => {
        mockAuth.logout();
        setUser(null);
        setActiveMembers(1);
    };

    const updateProfile = async (updates) => {
        const updatedUser = await mockAuth.updateUser(updates);
        setUser(updatedUser);
        return updatedUser;
    };

    return (
        <AuthContext.Provider value={{ user, loading, activeMembers, login, signup, logout, updateProfile }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
