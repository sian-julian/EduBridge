'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    bio: string;
    phone: string;
    profile_picture: string | null;
    date_joined: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
}

interface RegisterData {
    username: string;
    email: string;
    password: string;
    password2: string;
    first_name: string;
    last_name: string;
    role: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const loadUser = useCallback(async () => {
        try {
            const storedUser = localStorage.getItem('user');
            const tokens = localStorage.getItem('tokens');

            if (storedUser && tokens) {
                setUser(JSON.parse(storedUser));
                // Verify token is still valid by fetching profile
                try {
                    const response = await authAPI.getProfile();
                    setUser(response.data);
                    localStorage.setItem('user', JSON.stringify(response.data));
                } catch {
                    // Token expired and refresh failed
                    localStorage.removeItem('user');
                    localStorage.removeItem('tokens');
                    setUser(null);
                }
            }
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    const login = async (username: string, password: string) => {
        const response = await authAPI.login({ username, password });
        const { user: userData, tokens } = response.data;
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('tokens', JSON.stringify(tokens));
        setUser(userData);
    };

    const register = async (data: RegisterData) => {
        const response = await authAPI.register(data);
        const { user: userData, tokens } = response.data;
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('tokens', JSON.stringify(tokens));
        setUser(userData);
    };

    const logout = () => {
        const tokens = localStorage.getItem('tokens');
        if (tokens) {
            try {
                const { refresh } = JSON.parse(tokens);
                authAPI.logout(refresh);
            } catch {
                // Ignore logout API errors
            }
        }
        localStorage.removeItem('user');
        localStorage.removeItem('tokens');
        setUser(null);
        router.push('/login');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                isAuthenticated: !!user,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
