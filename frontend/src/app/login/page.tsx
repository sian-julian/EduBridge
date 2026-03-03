'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.username || !formData.password) {
            setError('Please fill in all fields.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await login(formData.username, formData.password);
            router.push('/dashboard');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { error?: string } } };
            setError(error.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* ===== LEFT PANEL — BRANDING ===== */}
            <div className="hidden lg:flex lg:w-[52%] animated-gradient-bg relative overflow-hidden">
                {/* Decorative orbs */}
                <div className="orb w-[350px] h-[350px] bg-[#a435f0]/20 top-[10%] left-[10%]" />
                <div className="orb w-[450px] h-[450px] bg-[#5624d0]/20 bottom-[5%] right-[5%]" />
                <div className="orb w-[250px] h-[250px] bg-[#c77dff]/10 top-[40%] right-[25%] animate-float" />

                <div className="relative z-10 flex flex-col justify-center px-16 xl:px-20 py-16 w-full">
                    <div className="animate-slide-left max-w-lg">
                        {/* Logo */}
                        <div className="flex items-center gap-3.5 mb-16">
                            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-xl border border-white/10">
                                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
                                </svg>
                            </div>
                            <span className="text-2xl font-extrabold text-white tracking-tight">
                                EduBridge
                            </span>
                        </div>

                        {/* Headline */}
                        <h1 className="text-[2.75rem] xl:text-5xl font-black text-white mb-8 leading-[1.1] tracking-[-0.02em]">
                            Welcome back to<br />
                            your learning<br />
                            <span className="bg-gradient-to-r from-[#c77dff] to-[#e0aaff] bg-clip-text text-transparent">
                                journey
                            </span>
                        </h1>

                        <p className="text-gray-400 text-lg xl:text-xl leading-relaxed mb-16 max-w-md">
                            Continue where you left off. Your courses, progress, and achievements are waiting for you.
                        </p>

                        {/* Stats */}
                        <div className="flex gap-12">
                            {[
                                { value: '10K+', label: 'Active Students' },
                                { value: '500+', label: 'Courses' },
                                { value: '98%', label: 'Satisfaction' },
                            ].map((stat, i) => (
                                <div key={i}>
                                    <p className="text-3xl xl:text-4xl font-black text-white mb-1">{stat.value}</p>
                                    <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ===== RIGHT PANEL — FORM ===== */}
            <div className="w-full lg:w-[48%] flex items-center justify-center px-8 lg:px-16 xl:px-24 bg-white">
                <div className="w-full max-w-[440px] animate-slide-right">
                    {/* Mobile Logo */}
                    <div className="flex items-center gap-3 mb-10 lg:hidden">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center shadow-lg">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
                            </svg>
                        </div>
                        <span className="text-2xl font-extrabold text-gray-900">EduBridge</span>
                    </div>

                    <h2 className="text-3xl lg:text-[2.25rem] font-black text-gray-900 mb-3 tracking-[-0.02em]">
                        Log in to your account
                    </h2>
                    <p className="text-gray-500 text-lg mb-10">
                        Enter your credentials to access your dashboard
                    </p>

                    {/* Error */}
                    {error && (
                        <div className="mb-8 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 animate-fade-in">
                            <svg className="w-6 h-6 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-600 text-[15px] font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-7">
                        {/* Username */}
                        <div>
                            <label htmlFor="username" className="block text-[15px] font-bold text-gray-700 mb-2.5">
                                Username
                            </label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                value={formData.username}
                                onChange={handleChange}
                                className="w-full px-5 py-4 border-2 border-gray-200 rounded-2xl text-gray-900 text-base placeholder-gray-400 transition-all duration-300 hover:border-gray-300 bg-gray-50/50 focus:bg-white"
                                placeholder="Enter your username"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-[15px] font-bold text-gray-700 mb-2.5">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full px-5 py-4 border-2 border-gray-200 rounded-2xl text-gray-900 text-base placeholder-gray-400 transition-all duration-300 hover:border-gray-300 bg-gray-50/50 focus:bg-white"
                                placeholder="Enter your password"
                            />
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold text-lg rounded-2xl hover:opacity-90 transition-all duration-300 shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 mt-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                'Sign in'
                            )}
                        </button>
                    </form>

                    {/* Bottom Link */}
                    <p className="mt-10 text-center text-base text-gray-500">
                        Don&apos;t have an account?{' '}
                        <Link
                            href="/register"
                            className="text-[#a435f0] font-bold hover:text-[#8710d8] transition-colors"
                        >
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
