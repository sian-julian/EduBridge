'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { courseAPI } from '@/lib/api';

interface Course {
    id: number;
    title: string;
    slug: string;
    short_description: string;
    level: string;
    is_published: boolean;
    total_lessons: number;
    enrolled_count: number;
    created_at: string;
}

export default function InstructorDashboardPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const res = await courseAPI.instructorCourses();
            setCourses(res.data);
        } catch (err) {
            console.error('Failed to fetch courses', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (slug: string) => {
        if (!confirm('Are you sure you want to delete this course?')) return;
        try {
            await courseAPI.deleteCourse(slug);
            setCourses(courses.filter((c) => c.slug !== slug));
        } catch {
            alert('Failed to delete course.');
        }
    };

    return (
        <ProtectedRoute allowedRoles={['faculty']}>
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />

                <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-12">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-10 animate-fade-up">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-[-0.02em]">
                                My <span className="gradient-text">Courses</span>
                            </h1>
                            <p className="text-gray-500 text-lg mt-2">Manage your courses and create new content</p>
                        </div>
                        <Link
                            href="/instructor/courses/create"
                            className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white rounded-2xl font-bold text-[15px] hover:opacity-90 transition-all shadow-lg shadow-purple-500/25 hover:scale-[1.02] shrink-0"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            Create Course
                        </Link>
                    </div>

                    {/* Courses */}
                    {loading ? (
                        <div className="space-y-5">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-white rounded-3xl p-7 border border-gray-100 animate-pulse">
                                    <div className="flex items-center gap-6">
                                        <div className="w-24 h-24 bg-gray-200 rounded-2xl shrink-0" />
                                        <div className="flex-1 space-y-3">
                                            <div className="h-5 bg-gray-200 rounded-full w-2/3" />
                                            <div className="h-4 bg-gray-200 rounded-full w-1/2" />
                                            <div className="h-4 bg-gray-200 rounded-full w-1/3" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : courses.length === 0 ? (
                        <div className="text-center py-24 bg-white rounded-3xl border border-gray-100">
                            <div className="text-6xl mb-6">🎓</div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-3">No courses yet</h3>
                            <p className="text-gray-500 text-lg mb-8">Create your first course and start teaching!</p>
                            <Link
                                href="/instructor/courses/create"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white rounded-2xl font-bold hover:opacity-90 shadow-lg"
                            >
                                Create Your First Course
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {courses.map((course, i) => (
                                <div
                                    key={course.id}
                                    className="bg-white rounded-3xl p-7 border border-gray-100 hover:border-purple-100 transition-all group animate-card-entry"
                                    style={{ animationDelay: `${i * 80}ms` }}
                                >
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                                        {/* Thumbnail */}
                                        <div className="w-full sm:w-28 h-28 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-2xl flex items-center justify-center text-4xl shrink-0">
                                            📚
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full ${course.is_published
                                                        ? 'bg-green-50 text-green-700 border border-green-200'
                                                        : 'bg-gray-100 text-gray-500 border border-gray-200'
                                                    }`}>
                                                    {course.is_published ? 'Published' : 'Draft'}
                                                </span>
                                                <span className="text-xs font-bold text-gray-400 uppercase">{course.level}</span>
                                            </div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1 truncate">{course.title}</h3>
                                            <p className="text-gray-500 text-sm line-clamp-1">{course.short_description}</p>

                                            <div className="flex items-center gap-5 mt-3 text-sm text-gray-400">
                                                <span>{course.total_lessons} lessons</span>
                                                <span>{course.enrolled_count} students</span>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-3 shrink-0">
                                            <Link
                                                href={`/courses/${course.slug}`}
                                                className="px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:border-[#a435f0] hover:text-[#a435f0] transition-all"
                                            >
                                                View
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(course.slug)}
                                                className="px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:border-red-300 hover:text-red-500 transition-all"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </ProtectedRoute>
    );
}
