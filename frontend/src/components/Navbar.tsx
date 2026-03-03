'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <nav className="bg-white/80 backdrop-blur-xl border-b border-gray-200/60 sticky top-0 z-50 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                <div className="flex justify-between items-center h-[72px]">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:shadow-purple-500/40 transition-all duration-300 group-hover:scale-105">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
                            </svg>
                        </div>
                        <span className="text-2xl font-extrabold text-gray-900 tracking-tight">
                            Edu<span className="gradient-text">Bridge</span>
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-3">
                        {isAuthenticated ? (
                            <>
                                <Link
                                    href="/dashboard"
                                    className="px-5 py-2.5 text-[15px] text-gray-600 hover:text-[#a435f0] hover:bg-purple-50 rounded-xl transition-all duration-200 font-medium"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/courses"
                                    className="px-5 py-2.5 text-[15px] text-gray-600 hover:text-[#a435f0] hover:bg-purple-50 rounded-xl transition-all duration-200 font-medium"
                                >
                                    Courses
                                </Link>
                                {user?.role === 'admin' && (
                                    <Link
                                        href="/admin"
                                        className="px-5 py-2.5 text-[15px] text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-200 font-bold"
                                    >
                                        🛡 Admin
                                    </Link>
                                )}

                                {/* User Dropdown */}
                                <div className="relative ml-2" ref={dropdownRef}>
                                    <button
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                        className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-all duration-200"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center text-white text-[15px] font-bold shadow-md shadow-purple-500/20">
                                            {user?.first_name?.charAt(0)?.toUpperCase() || 'U'}
                                        </div>
                                        <svg className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>

                                    {isDropdownOpen && (
                                        <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-2xl shadow-gray-200/80 border border-gray-100 py-2 animate-scale-in origin-top-right">
                                            <div className="px-5 py-4 border-b border-gray-100">
                                                <p className="text-base font-bold text-gray-900">
                                                    {user?.first_name} {user?.last_name}
                                                </p>
                                                <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
                                                <span className="inline-block mt-2 px-3 py-1 text-xs font-bold rounded-full bg-gradient-to-r from-purple-50 to-indigo-50 text-[#a435f0] capitalize tracking-wide">
                                                    {user?.role}
                                                </span>
                                            </div>
                                            <div className="py-1">
                                                <Link
                                                    href="/profile"
                                                    className="flex items-center gap-3 px-5 py-3 text-[15px] text-gray-700 hover:bg-gray-50 transition-colors"
                                                    onClick={() => setIsDropdownOpen(false)}
                                                >
                                                    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                                    </svg>
                                                    My Profile
                                                </Link>
                                            </div>
                                            <div className="border-t border-gray-100 pt-1">
                                                <button
                                                    onClick={() => { setIsDropdownOpen(false); logout(); }}
                                                    className="flex items-center gap-3 w-full text-left px-5 py-3 text-[15px] text-red-600 hover:bg-red-50 transition-colors"
                                                >
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H15" />
                                                    </svg>
                                                    Sign Out
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link
                                    href="/login"
                                    className="px-6 py-2.5 text-[15px] text-gray-700 hover:text-[#a435f0] font-semibold transition-colors duration-200"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="px-7 py-3 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white rounded-xl font-bold text-[15px] hover:opacity-90 transition-all duration-200 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] btn-glow"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-3 rounded-xl hover:bg-gray-100 transition-colors"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            {isMenuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden border-t border-gray-100 bg-white/95 backdrop-blur-xl animate-fade-in">
                    <div className="px-6 py-6 space-y-3">
                        {isAuthenticated ? (
                            <>
                                <div className="flex items-center gap-4 px-4 py-4 mb-3 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center text-white font-bold text-lg">
                                        {user?.first_name?.charAt(0)?.toUpperCase() || 'U'}
                                    </div>
                                    <div>
                                        <p className="text-base font-bold text-gray-900">{user?.first_name} {user?.last_name}</p>
                                        <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
                                    </div>
                                </div>
                                <Link href="/dashboard" className="block px-4 py-3.5 text-base text-gray-700 hover:bg-gray-50 rounded-xl font-medium" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
                                <Link href="/courses" className="block px-4 py-3.5 text-base text-gray-700 hover:bg-gray-50 rounded-xl font-medium" onClick={() => setIsMenuOpen(false)}>Courses</Link>
                                <Link href="/profile" className="block px-4 py-3.5 text-base text-gray-700 hover:bg-gray-50 rounded-xl font-medium" onClick={() => setIsMenuOpen(false)}>My Profile</Link>
                                <div className="pt-2 border-t border-gray-100">
                                    <button onClick={() => { setIsMenuOpen(false); logout(); }} className="block w-full text-left px-4 py-3.5 text-base text-red-600 hover:bg-red-50 rounded-xl font-medium">
                                        Sign Out
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="space-y-3">
                                <Link href="/login" className="block px-4 py-3.5 text-base text-gray-700 hover:bg-gray-50 rounded-xl font-medium" onClick={() => setIsMenuOpen(false)}>Log in</Link>
                                <Link href="/register" className="block text-center px-4 py-3.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white rounded-xl font-bold text-base shadow-lg" onClick={() => setIsMenuOpen(false)}>Sign up</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
