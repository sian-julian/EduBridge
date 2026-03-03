'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        username: '',
        email: '',
        password: '',
        password2: '',
        role: 'student',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const { register } = useAuth();
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const getPasswordStrength = (password: string) => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        return strength;
    };

    const passwordStrength = getPasswordStrength(formData.password);
    const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.first_name) newErrors.first_name = 'First name is required';
        if (!formData.last_name) newErrors.last_name = 'Last name is required';
        if (!formData.username) newErrors.username = 'Username is required';
        if (formData.username && formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters';
        if (!formData.email) newErrors.email = 'Email is required';
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Enter a valid email';
        if (!formData.password) newErrors.password = 'Password is required';
        if (formData.password && formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
        if (formData.password !== formData.password2) newErrors.password2 = 'Passwords do not match';
        if (!agreedToTerms) newErrors.terms = 'You must agree to the terms';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            await register(formData);
            router.push('/dashboard');
        } catch (err: unknown) {
            const error = err as { response?: { data?: Record<string, string[]> } };
            if (error.response?.data) {
                const apiErrors: Record<string, string> = {};
                Object.entries(error.response.data).forEach(([key, value]) => {
                    apiErrors[key] = Array.isArray(value) ? value[0] : String(value);
                });
                setErrors(apiErrors);
            } else {
                setErrors({ general: 'Registration failed. Please try again.' });
            }
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = (field: string) =>
        `w-full px-5 py-4 border-2 rounded-2xl text-gray-900 text-base placeholder-gray-400 transition-all duration-300 hover:border-gray-300 bg-gray-50/50 focus:bg-white ${errors[field] ? 'border-red-300 focus:border-red-500' : 'border-gray-200'
        }`;

    return (
        <div className="min-h-screen flex">
            {/* ===== LEFT PANEL — FORM ===== */}
            <div className="w-full lg:w-[52%] flex items-center justify-center px-8 lg:px-14 xl:px-20 py-12 bg-white">
                <div className="w-full max-w-[520px] animate-fade-up">
                    {/* Mobile Logo */}
                    <div className="flex items-center gap-3 mb-8 lg:hidden">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center shadow-lg">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
                            </svg>
                        </div>
                        <span className="text-2xl font-extrabold text-gray-900">EduBridge</span>
                    </div>

                    <h2 className="text-3xl lg:text-[2.25rem] font-black text-gray-900 mb-3 tracking-[-0.02em]">
                        Create your account
                    </h2>
                    <p className="text-gray-500 text-lg mb-10">
                        Start your learning journey today
                    </p>

                    {/* General Error */}
                    {errors.general && (
                        <div className="mb-8 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 animate-fade-in">
                            <svg className="w-6 h-6 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-600 text-[15px] font-medium">{errors.general}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Role Selector */}
                        <div>
                            <label className="block text-[15px] font-bold text-gray-700 mb-3">I want to</label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: 'student' })}
                                    className={`p-5 rounded-2xl border-2 transition-all duration-300 text-left group ${formData.role === 'student'
                                            ? 'border-[#a435f0] bg-purple-50/60 shadow-lg shadow-purple-500/10'
                                            : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-md'
                                        }`}
                                >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 ${formData.role === 'student' ? 'bg-[#a435f0] shadow-lg shadow-purple-500/30' : 'bg-gray-100 group-hover:bg-gray-200'
                                        }`}>
                                        <svg className={`w-6 h-6 ${formData.role === 'student' ? 'text-white' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
                                        </svg>
                                    </div>
                                    <p className={`font-bold text-base ${formData.role === 'student' ? 'text-[#a435f0]' : 'text-gray-700'}`}>
                                        Learn
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">As a Student</p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: 'faculty' })}
                                    className={`p-5 rounded-2xl border-2 transition-all duration-300 text-left group ${formData.role === 'faculty'
                                            ? 'border-[#a435f0] bg-purple-50/60 shadow-lg shadow-purple-500/10'
                                            : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-md'
                                        }`}
                                >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 ${formData.role === 'faculty' ? 'bg-[#a435f0] shadow-lg shadow-purple-500/30' : 'bg-gray-100 group-hover:bg-gray-200'
                                        }`}>
                                        <svg className={`w-6 h-6 ${formData.role === 'faculty' ? 'text-white' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                        </svg>
                                    </div>
                                    <p className={`font-bold text-base ${formData.role === 'faculty' ? 'text-[#a435f0]' : 'text-gray-700'}`}>
                                        Teach
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">As Faculty</p>
                                </button>
                            </div>
                        </div>

                        {/* Name Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="first_name" className="block text-[15px] font-bold text-gray-700 mb-2.5">
                                    First Name
                                </label>
                                <input id="first_name" name="first_name" type="text" value={formData.first_name} onChange={handleChange} className={inputClasses('first_name')} placeholder="John" />
                                {errors.first_name && <p className="text-red-500 text-sm mt-2 font-medium">{errors.first_name}</p>}
                            </div>
                            <div>
                                <label htmlFor="last_name" className="block text-[15px] font-bold text-gray-700 mb-2.5">
                                    Last Name
                                </label>
                                <input id="last_name" name="last_name" type="text" value={formData.last_name} onChange={handleChange} className={inputClasses('last_name')} placeholder="Doe" />
                                {errors.last_name && <p className="text-red-500 text-sm mt-2 font-medium">{errors.last_name}</p>}
                            </div>
                        </div>

                        {/* Username */}
                        <div>
                            <label htmlFor="username" className="block text-[15px] font-bold text-gray-700 mb-2.5">Username</label>
                            <input id="username" name="username" type="text" value={formData.username} onChange={handleChange} className={inputClasses('username')} placeholder="johndoe" />
                            {errors.username && <p className="text-red-500 text-sm mt-2 font-medium">{errors.username}</p>}
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-[15px] font-bold text-gray-700 mb-2.5">Email</label>
                            <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} className={inputClasses('email')} placeholder="john@example.com" />
                            {errors.email && <p className="text-red-500 text-sm mt-2 font-medium">{errors.email}</p>}
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-[15px] font-bold text-gray-700 mb-2.5">Password</label>
                            <input id="password" name="password" type="password" value={formData.password} onChange={handleChange} className={inputClasses('password')} placeholder="At least 8 characters" />
                            {errors.password && <p className="text-red-500 text-sm mt-2 font-medium">{errors.password}</p>}
                            {formData.password && (
                                <div className="mt-3">
                                    <div className="flex gap-1.5">
                                        {[1, 2, 3, 4].map((level) => (
                                            <div key={level} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${passwordStrength >= level ? strengthColors[passwordStrength] : 'bg-gray-200'}`} />
                                        ))}
                                    </div>
                                    <p className={`text-sm mt-1.5 font-medium ${passwordStrength <= 1 ? 'text-red-500' : passwordStrength <= 2 ? 'text-orange-500' : passwordStrength <= 3 ? 'text-yellow-600' : 'text-green-600'}`}>
                                        {strengthLabels[passwordStrength]}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label htmlFor="password2" className="block text-[15px] font-bold text-gray-700 mb-2.5">Confirm Password</label>
                            <input id="password2" name="password2" type="password" value={formData.password2} onChange={handleChange} className={inputClasses('password2')} placeholder="Confirm your password" />
                            {errors.password2 && <p className="text-red-500 text-sm mt-2 font-medium">{errors.password2}</p>}
                        </div>

                        {/* Terms */}
                        <div className="flex items-start gap-3 pt-1">
                            <input
                                id="terms"
                                type="checkbox"
                                checked={agreedToTerms}
                                onChange={(e) => { setAgreedToTerms(e.target.checked); if (errors.terms) setErrors({ ...errors, terms: '' }); }}
                                className="mt-1 w-5 h-5 text-[#a435f0] border-2 border-gray-300 rounded-md focus:ring-[#a435f0] cursor-pointer"
                            />
                            <label htmlFor="terms" className="text-[15px] text-gray-600 leading-relaxed cursor-pointer">
                                I agree to the{' '}
                                <span className="text-[#a435f0] font-semibold hover:underline">Terms of Service</span>{' '}and{' '}
                                <span className="text-[#a435f0] font-semibold hover:underline">Privacy Policy</span>
                            </label>
                        </div>
                        {errors.terms && <p className="text-red-500 text-sm font-medium -mt-3">{errors.terms}</p>}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold text-lg rounded-2xl hover:opacity-90 transition-all duration-300 shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                        >
                            {loading ? (
                                <>
                                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                'Create account'
                            )}
                        </button>
                    </form>

                    {/* Bottom Link */}
                    <p className="mt-10 text-center text-base text-gray-500">
                        Already have an account?{' '}
                        <Link href="/login" className="text-[#a435f0] font-bold hover:text-[#8710d8] transition-colors">
                            Log in
                        </Link>
                    </p>
                </div>
            </div>

            {/* ===== RIGHT PANEL — BRANDING ===== */}
            <div className="hidden lg:flex lg:w-[48%] animated-gradient-bg relative overflow-hidden">
                <div className="orb w-[350px] h-[350px] bg-[#a435f0]/20 top-[10%] right-[10%]" />
                <div className="orb w-[450px] h-[450px] bg-[#5624d0]/20 bottom-[5%] left-[5%]" />
                <div className="orb w-[250px] h-[250px] bg-[#c77dff]/10 bottom-[35%] left-[25%] animate-float" />

                <div className="relative z-10 flex flex-col justify-center px-16 xl:px-20 py-16 w-full">
                    <div className="animate-slide-right max-w-lg">
                        <h1 className="text-[2.75rem] xl:text-5xl font-black text-white mb-8 leading-[1.1] tracking-[-0.02em]">
                            Begin your path to<br />
                            <span className="bg-gradient-to-r from-[#c77dff] to-[#e0aaff] bg-clip-text text-transparent">
                                mastery
                            </span>
                        </h1>
                        <p className="text-gray-400 text-lg xl:text-xl leading-relaxed mb-14 max-w-md">
                            Join thousands of learners and educators building the future of education together.
                        </p>

                        {/* Feature Cards */}
                        <div className="space-y-5">
                            {[
                                { icon: '🎓', title: 'Expert-led Courses', desc: 'Learn from industry professionals' },
                                { icon: '📊', title: 'Track Progress', desc: 'Monitor your learning journey' },
                                { icon: '🏆', title: 'Earn Certificates', desc: 'Verified credentials for your skills' },
                            ].map((feature, i) => (
                                <div key={i} className="glass rounded-2xl p-5 flex items-center gap-5 hover:bg-white/10 transition-colors duration-300">
                                    <div className="text-3xl">{feature.icon}</div>
                                    <div>
                                        <p className="text-white font-bold text-base">{feature.title}</p>
                                        <p className="text-gray-400 text-sm mt-0.5">{feature.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
