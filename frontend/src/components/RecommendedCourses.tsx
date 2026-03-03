'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { recommendationAPI } from '@/lib/api';

interface RecommendedCourse {
    id: number;
    title: string;
    slug: string;
    description: string;
    category: string;
    level: string;
    instructor_name: string;
    enrollment_count: number;
    average_rating: number | null;
    rating_count: number;
    relevance_score: number;
    lesson_count: number;
}

interface RecommendationData {
    method: string;
    label: string;
    description: string;
    courses: RecommendedCourse[];
}

export default function RecommendedCourses() {
    const [data, setData] = useState<RecommendationData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const res = await recommendationAPI.recommended(6);
                setData(res.data);
            } catch {
                // Silent — non-critical section
            } finally {
                setLoading(false);
            }
        };
        fetchRecommendations();
    }, []);

    if (loading) {
        return (
            <section className="py-20 bg-gradient-to-b from-white to-purple-50/30">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                    <div className="h-8 bg-gray-200 rounded-full w-64 mb-4 animate-pulse" />
                    <div className="h-5 bg-gray-200 rounded-full w-96 mb-12 animate-pulse" />
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white rounded-3xl p-6 border border-gray-100 animate-pulse">
                                <div className="h-4 bg-gray-200 rounded-full w-1/3 mb-4" />
                                <div className="h-6 bg-gray-200 rounded-full w-3/4 mb-3" />
                                <div className="h-4 bg-gray-200 rounded-full w-full mb-2" />
                                <div className="h-4 bg-gray-200 rounded-full w-2/3 mb-6" />
                                <div className="h-8 bg-gray-200 rounded-full w-1/2" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (!data || data.courses.length === 0) return null;

    const levelColors: Record<string, string> = {
        beginner: 'bg-green-100 text-green-700',
        intermediate: 'bg-blue-100 text-blue-700',
        advanced: 'bg-red-100 text-red-700',
    };

    const methodIcons: Record<string, string> = {
        ai_collaborative: '🤖',
        content_based: '🎯',
        popularity: '🔥',
    };

    return (
        <section className="py-20 lg:py-28 bg-gradient-to-b from-white to-purple-50/30">
            <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                {/* Header */}
                <div className="text-center mb-14">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-purple-50 rounded-full text-sm font-semibold text-[#a435f0] mb-4">
                        {methodIcons[data.method] || '✨'} AI-Powered
                    </div>
                    <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-4 tracking-tight">
                        {data.label}
                    </h2>
                    <p className="text-gray-500 text-lg max-w-xl mx-auto">
                        {data.description}
                    </p>
                </div>

                {/* Course Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data.courses.map((course, i) => (
                        <Link
                            key={course.id}
                            href={`/courses/${course.slug}`}
                            className="group bg-white rounded-3xl p-7 border-2 border-gray-100 hover:border-purple-200 hover:shadow-xl hover:shadow-purple-500/5 transition-all duration-300 animate-fade-up block"
                            style={{ animationDelay: `${i * 80}ms` }}
                        >
                            {/* Category + Level */}
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-xs font-bold text-[#a435f0] bg-purple-50 px-3 py-1 rounded-full">
                                    {course.category}
                                </span>
                                <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${levelColors[course.level] || 'bg-gray-100 text-gray-600'}`}>
                                    {course.level}
                                </span>
                            </div>

                            {/* Title */}
                            <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-[#a435f0] transition-colors leading-snug line-clamp-2">
                                {course.title}
                            </h3>

                            {/* Description */}
                            <p className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed">
                                {course.description}
                            </p>

                            {/* Instructor */}
                            <p className="text-sm text-gray-400 mb-4">
                                by <span className="font-medium text-gray-600">{course.instructor_name}</span>
                            </p>

                            {/* Rating + Stats */}
                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                <div className="flex items-center gap-1.5">
                                    {course.average_rating ? (
                                        <>
                                            <span className="text-amber-500 text-sm">★</span>
                                            <span className="font-bold text-sm text-gray-900">{course.average_rating}</span>
                                            <span className="text-xs text-gray-400">({course.rating_count})</span>
                                        </>
                                    ) : (
                                        <span className="text-xs text-gray-400">No ratings yet</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3 text-xs text-gray-400">
                                    <span>{course.lesson_count} lessons</span>
                                    <span>·</span>
                                    <span>{course.enrollment_count} enrolled</span>
                                </div>
                            </div>

                            {/* AI Score Badge */}
                            {data.method === 'ai_collaborative' && (
                                <div className="mt-3 pt-3 border-t border-gray-100">
                                    <div className="flex items-center gap-2">
                                        <div className="h-1.5 flex-1 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-[#a435f0] to-[#5624d0] rounded-full transition-all duration-700"
                                                style={{ width: `${Math.round(course.relevance_score * 100)}%` }}
                                            />
                                        </div>
                                        <span className="text-xs font-bold text-[#a435f0]">
                                            {Math.round(course.relevance_score * 100)}% match
                                        </span>
                                    </div>
                                </div>
                            )}
                        </Link>
                    ))}
                </div>

                {/* View All */}
                <div className="text-center mt-12">
                    <Link
                        href="/courses"
                        className="inline-flex items-center gap-2 px-8 py-3.5 border-2 border-gray-200 text-gray-700 font-bold rounded-2xl hover:border-[#a435f0] hover:text-[#a435f0] transition-all"
                    >
                        Browse All Courses →
                    </Link>
                </div>
            </div>
        </section>
    );
}
