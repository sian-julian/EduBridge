'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function DashboardPage() {
    const { user } = useAuth();

    const getRoleBasedContent = () => {
        switch (user?.role) {
            case 'faculty':
                return {
                    greeting: 'Welcome back, Professor',
                    subtitle: 'Here\'s an overview of your teaching activity',
                    cards: [
                        { title: 'My Courses', value: '—', desc: 'Courses you created', icon: '📚', href: '/courses', color: 'from-purple-500 to-indigo-600' },
                        { title: 'Students', value: '—', desc: 'Total enrolled students', icon: '👥', href: '#', color: 'from-blue-500 to-cyan-600' },
                        { title: 'Quizzes', value: '—', desc: 'Active quizzes', icon: '📝', href: '#', color: 'from-amber-500 to-orange-600' },
                    ],
                    actions: [
                        { label: 'Create New Course', href: '/courses/create', primary: true },
                        { label: 'View Students', href: '#', primary: false },
                    ],
                };
            case 'admin':
                return {
                    greeting: 'Admin Dashboard',
                    subtitle: 'Platform overview and management tools',
                    cards: [
                        { title: 'Users', value: '—', desc: 'Total platform users', icon: '👥', href: '#', color: 'from-purple-500 to-indigo-600' },
                        { title: 'Courses', value: '—', desc: 'Total courses', icon: '📚', href: '/courses', color: 'from-blue-500 to-cyan-600' },
                        { title: 'Certificates', value: '—', desc: 'Issued certificates', icon: '🏆', href: '#', color: 'from-emerald-500 to-teal-600' },
                    ],
                    actions: [
                        { label: 'Manage Users', href: '#', primary: true },
                        { label: 'Manage Courses', href: '/courses', primary: false },
                    ],
                };
            default:
                return {
                    greeting: 'Welcome back',
                    subtitle: 'Here\'s what\'s happening with your learning journey',
                    cards: [
                        { title: 'Enrolled Courses', value: '—', desc: 'Courses you are taking', icon: '📚', href: '/courses', color: 'from-purple-500 to-indigo-600' },
                        { title: 'Completed', value: '—', desc: 'Courses completed', icon: '✅', href: '#', color: 'from-emerald-500 to-teal-600' },
                        { title: 'Certificates', value: '—', desc: 'Certificates earned', icon: '🏆', href: '#', color: 'from-amber-500 to-orange-600' },
                    ],
                    actions: [
                        { label: 'Browse Courses', href: '/courses', primary: true },
                        { label: 'My Progress', href: '#', primary: false },
                    ],
                };
        }
    };

    const content = getRoleBasedContent();

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />

                <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-12">
                    {/* Header */}
                    <div className="mb-12 animate-fade-up">
                        <h1 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-[-0.02em]">
                            {content.greeting}, <span className="gradient-text">{user?.first_name}!</span>
                        </h1>
                        <p className="text-gray-500 text-lg mt-2">
                            {content.subtitle}
                        </p>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7 mb-10">
                        {content.cards.map((card, i) => (
                            <Link
                                key={i}
                                href={card.href}
                                className="bg-white rounded-3xl p-8 border border-gray-100 hover:border-purple-100 transition-all duration-300 group hover-lift animate-card-entry"
                                style={{ animationDelay: `${i * 120}ms` }}
                            >
                                <div className="flex items-start justify-between mb-6">
                                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                                        {card.icon}
                                    </div>
                                </div>
                                <p className="text-4xl font-black text-gray-900 mb-2">{card.value}</p>
                                <p className="text-base font-bold text-gray-700">{card.title}</p>
                                <p className="text-sm text-gray-500 mt-1">{card.desc}</p>
                            </Link>
                        ))}
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-100 animate-fade-up" style={{ animationDelay: '400ms' }}>
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
                        <div className="flex flex-wrap gap-4">
                            {content.actions.map((action, i) => (
                                <Link
                                    key={i}
                                    href={action.href}
                                    className={`px-7 py-3.5 rounded-xl font-bold text-[15px] transition-all duration-300 ${action.primary
                                            ? 'bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white hover:opacity-90 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02]'
                                            : 'border-2 border-gray-200 text-gray-700 hover:border-[#a435f0] hover:text-[#a435f0]'
                                        }`}
                                >
                                    {action.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Profile Card */}
                    <div className="mt-8 bg-white rounded-3xl p-8 border border-gray-100 animate-fade-up" style={{ animationDelay: '500ms' }}>
                        <div className="flex items-center gap-6">
                            <div className="w-18 h-18 min-w-[72px] min-h-[72px] rounded-2xl bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-purple-500/20">
                                {user?.first_name?.charAt(0)?.toUpperCase()}{user?.last_name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                                <p className="text-xl font-bold text-gray-900">{user?.first_name} {user?.last_name}</p>
                                <p className="text-base text-gray-500 mt-1">{user?.email}</p>
                                <span className="inline-block mt-2 px-4 py-1 text-sm font-bold rounded-full bg-gradient-to-r from-purple-50 to-indigo-50 text-[#a435f0] capitalize tracking-wide">
                                    {user?.role}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}
