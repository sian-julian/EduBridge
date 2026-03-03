'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { courseAPI } from '@/lib/api';

interface Category {
    id: number;
    name: string;
    slug: string;
}

export default function CreateCoursePage() {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        short_description: '',
        category: '',
        level: 'beginner',
        duration_hours: 0,
        is_published: false,
    });
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    useEffect(() => {
        courseAPI.categories().then((res) => setCategories(res.data)).catch(console.error);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        });
        if (error) setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.description) {
            setError('Title and description are required.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const data = {
                ...formData,
                category: formData.category ? Number(formData.category) : null,
                duration_hours: Number(formData.duration_hours),
            };
            await courseAPI.createCourse(data);
            router.push('/instructor/courses');
        } catch (err: unknown) {
            const apiErr = err as { response?: { data?: Record<string, string[]> } };
            if (apiErr.response?.data) {
                const msgs = Object.values(apiErr.response.data).flat();
                setError(msgs.join(' '));
            } else {
                setError('Failed to create course.');
            }
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = 'w-full px-5 py-4 border-2 border-gray-200 rounded-2xl text-gray-900 text-base placeholder-gray-400 transition-all duration-300 hover:border-gray-300 bg-gray-50/50 focus:bg-white';

    return (
        <ProtectedRoute allowedRoles={['faculty']}>
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />

                <div className="max-w-3xl mx-auto px-6 sm:px-8 py-12">
                    <div className="animate-fade-up">
                        <h1 className="text-3xl lg:text-4xl font-black text-gray-900 mb-3 tracking-[-0.02em]">
                            Create a New <span className="gradient-text">Course</span>
                        </h1>
                        <p className="text-gray-500 text-lg mb-10">Fill in the details to create your course</p>
                    </div>

                    <div className="bg-white rounded-3xl p-8 lg:p-10 border border-gray-100 animate-fade-up delay-200">
                        {error && (
                            <div className="mb-8 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-[15px] font-medium animate-fade-in">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-7">
                            {/* Title */}
                            <div>
                                <label htmlFor="title" className="block text-[15px] font-bold text-gray-700 mb-2.5">Course Title</label>
                                <input id="title" name="title" type="text" value={formData.title} onChange={handleChange} className={inputClasses} placeholder="e.g. Complete Python Masterclass" />
                            </div>

                            {/* Short Description */}
                            <div>
                                <label htmlFor="short_description" className="block text-[15px] font-bold text-gray-700 mb-2.5">Short Description</label>
                                <input id="short_description" name="short_description" type="text" value={formData.short_description} onChange={handleChange} className={inputClasses} placeholder="Brief one-liner that appears on the course card" maxLength={300} />
                            </div>

                            {/* Description */}
                            <div>
                                <label htmlFor="description" className="block text-[15px] font-bold text-gray-700 mb-2.5">Full Description</label>
                                <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={6} className={`${inputClasses} resize-none`} placeholder="Detailed course description..." />
                            </div>

                            {/* Category + Level Row */}
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label htmlFor="category" className="block text-[15px] font-bold text-gray-700 mb-2.5">Category</label>
                                    <select id="category" name="category" value={formData.category} onChange={handleChange} className={inputClasses}>
                                        <option value="">Select a category</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="level" className="block text-[15px] font-bold text-gray-700 mb-2.5">Level</label>
                                    <select id="level" name="level" value={formData.level} onChange={handleChange} className={inputClasses}>
                                        <option value="beginner">Beginner</option>
                                        <option value="intermediate">Intermediate</option>
                                        <option value="advanced">Advanced</option>
                                    </select>
                                </div>
                            </div>

                            {/* Duration */}
                            <div>
                                <label htmlFor="duration_hours" className="block text-[15px] font-bold text-gray-700 mb-2.5">Estimated Duration (hours)</label>
                                <input id="duration_hours" name="duration_hours" type="number" min={0} value={formData.duration_hours} onChange={handleChange} className={inputClasses} />
                            </div>

                            {/* Published Toggle */}
                            <div className="flex items-center gap-4 pt-2">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="is_published"
                                        checked={formData.is_published}
                                        onChange={handleChange}
                                        className="sr-only peer"
                                    />
                                    <div className="w-12 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-[#a435f0] transition-all after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:after:translate-x-5 shadow-inner" />
                                </label>
                                <div>
                                    <p className="text-[15px] font-bold text-gray-700">Publish immediately</p>
                                    <p className="text-sm text-gray-500">Published courses are visible to students</p>
                                </div>
                            </div>

                            {/* Submit */}
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 py-4 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold text-lg rounded-2xl hover:opacity-90 transition-all shadow-xl shadow-purple-500/25 disabled:opacity-50 flex items-center justify-center gap-3"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        'Create Course'
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="px-8 py-4 border-2 border-gray-200 text-gray-600 font-bold rounded-2xl hover:border-gray-300 transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}
