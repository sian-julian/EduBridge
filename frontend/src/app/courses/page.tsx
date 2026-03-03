'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { courseAPI } from '@/lib/api';

interface Course {
    id: number;
    title: string;
    slug: string;
    short_description: string;
    thumbnail: string | null;
    level: string;
    duration_hours: number;
    price: number;
    is_featured: boolean;
    instructor_name: string;
    category_name: string | null;
    total_lessons: number;
    enrolled_count: number;
    is_enrolled: boolean;
}

interface Category {
    id: number;
    name: string;
    slug: string;
    course_count: number;
}

const levelBadgeColors: Record<string, string> = {
    beginner: 'bg-green-50 text-green-700 border-green-200',
    intermediate: 'bg-amber-50 text-amber-700 border-amber-200',
    advanced: 'bg-red-50 text-red-700 border-red-200',
};

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedLevel, setSelectedLevel] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchCategories();
        fetchCourses();
    }, []);

    useEffect(() => {
        fetchCourses();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCategory, selectedLevel]);

    const fetchCategories = async () => {
        try {
            const res = await courseAPI.categories();
            setCategories(res.data);
        } catch (err) {
            console.error('Failed to fetch categories', err);
        }
    };

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const params: Record<string, string> = {};
            if (selectedCategory) params.category = selectedCategory;
            if (selectedLevel) params.level = selectedLevel;
            if (searchQuery) params.search = searchQuery;
            const res = await courseAPI.list(params);
            setCourses(res.data);
        } catch (err) {
            console.error('Failed to fetch courses', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchCourses();
    };

    return (
        <div className="min-h-screen bg-[#f7f9fa]">
            <Navbar />

            {/* Hero Banner */}
            <section className="bg-gradient-to-br from-gray-900 via-[#1a0f2e] to-[#0f0a1f] text-white py-20 relative overflow-hidden">
                <div className="orb w-[400px] h-[400px] bg-[#a435f0]/15 top-[-100px] right-[10%]" />
                <div className="orb w-[300px] h-[300px] bg-[#5624d0]/10 bottom-[-50px] left-[20%] animate-float" />
                <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                    <div className="max-w-3xl animate-fade-up">
                        <h1 className="text-4xl lg:text-5xl font-black mb-5 tracking-[-0.02em]">
                            Explore Our <span className="bg-gradient-to-r from-[#c77dff] to-[#e0aaff] bg-clip-text text-transparent">Courses</span>
                        </h1>
                        <p className="text-gray-400 text-xl mb-10 leading-relaxed">
                            Discover expert-led courses across web development, data science, AI, and more. Learn at your own pace.
                        </p>

                        {/* Search Bar */}
                        <form onSubmit={handleSearch} className="flex gap-3 animate-fade-up delay-200">
                            <div className="flex-1 relative">
                                <svg className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                                </svg>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search for courses..."
                                    className="w-full pl-14 pr-6 py-4 bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl text-white text-base placeholder-gray-500 focus:outline-none focus:border-[#a435f0] focus:ring-2 focus:ring-[#a435f0]/20 transition-all"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-8 py-4 bg-gradient-to-r from-[#a435f0] to-[#5624d0] rounded-2xl font-bold text-base hover:opacity-90 transition-all shadow-lg shadow-purple-500/25 hover:scale-[1.02]"
                            >
                                Search
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-12">
                <div className="flex flex-col lg:flex-row gap-10">
                    {/* Sidebar — Filters */}
                    <aside className="lg:w-[260px] shrink-0">
                        <div className="bg-white rounded-3xl p-7 border border-gray-100 sticky top-24">
                            <h3 className="text-lg font-bold text-gray-900 mb-6">Filters</h3>

                            {/* Category Filter */}
                            <div className="mb-7">
                                <label className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3 block">Category</label>
                                <div className="space-y-2">
                                    <button
                                        onClick={() => setSelectedCategory('')}
                                        className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${!selectedCategory ? 'bg-purple-50 text-[#a435f0] font-bold' : 'text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        All Categories
                                    </button>
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setSelectedCategory(cat.slug)}
                                            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${selectedCategory === cat.slug ? 'bg-purple-50 text-[#a435f0] font-bold' : 'text-gray-600 hover:bg-gray-50'
                                                }`}
                                        >
                                            {cat.name}
                                            <span className="text-gray-400 ml-1">({cat.course_count})</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Level Filter */}
                            <div>
                                <label className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3 block">Level</label>
                                <div className="space-y-2">
                                    <button
                                        onClick={() => setSelectedLevel('')}
                                        className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${!selectedLevel ? 'bg-purple-50 text-[#a435f0] font-bold' : 'text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        All Levels
                                    </button>
                                    {['beginner', 'intermediate', 'advanced'].map((level) => (
                                        <button
                                            key={level}
                                            onClick={() => setSelectedLevel(level)}
                                            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium capitalize transition-all ${selectedLevel === level ? 'bg-purple-50 text-[#a435f0] font-bold' : 'text-gray-600 hover:bg-gray-50'
                                                }`}
                                        >
                                            {level}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Course Grid */}
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-8">
                            <p className="text-gray-500 text-base">
                                Showing <span className="font-bold text-gray-900">{courses.length}</span> courses
                            </p>
                        </div>

                        {loading ? (
                            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-7">
                                {[1, 2, 3, 4, 5, 6].map((i) => (
                                    <div key={i} className="bg-white rounded-3xl overflow-hidden border border-gray-100 animate-pulse">
                                        <div className="h-48 bg-gray-200" />
                                        <div className="p-6 space-y-3">
                                            <div className="h-4 bg-gray-200 rounded-full w-1/3" />
                                            <div className="h-6 bg-gray-200 rounded-full w-3/4" />
                                            <div className="h-4 bg-gray-200 rounded-full w-full" />
                                            <div className="h-4 bg-gray-200 rounded-full w-2/3" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : courses.length === 0 ? (
                            <div className="text-center py-24 animate-fade-in">
                                <div className="text-6xl mb-6">📚</div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-3">No courses found</h3>
                                <p className="text-gray-500 text-lg">Try adjusting your filters or search term.</p>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-7">
                                {courses.map((course, i) => (
                                    <Link
                                        key={course.id}
                                        href={`/courses/${course.slug}`}
                                        className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-purple-100 transition-all duration-300 group hover-lift animate-card-entry"
                                        style={{ animationDelay: `${i * 80}ms` }}
                                    >
                                        {/* Thumbnail */}
                                        <div className="relative h-48 bg-gradient-to-br from-purple-100 to-indigo-100 overflow-hidden">
                                            {course.thumbnail ? (
                                                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <div className="text-6xl opacity-30 group-hover:scale-110 transition-transform duration-300">📚</div>
                                                </div>
                                            )}
                                            {course.is_featured && (
                                                <span className="absolute top-4 left-4 px-3 py-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">
                                                    ⭐ Featured
                                                </span>
                                            )}
                                            {course.is_enrolled && (
                                                <span className="absolute top-4 right-4 px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full shadow-lg">
                                                    ✓ Enrolled
                                                </span>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="p-6">
                                            <div className="flex items-center gap-2 mb-3">
                                                {course.category_name && (
                                                    <span className="text-xs font-bold text-[#a435f0] bg-purple-50 px-3 py-1 rounded-full">
                                                        {course.category_name}
                                                    </span>
                                                )}
                                                <span className={`text-xs font-bold px-3 py-1 rounded-full border capitalize ${levelBadgeColors[course.level] || ''}`}>
                                                    {course.level}
                                                </span>
                                            </div>

                                            <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 group-hover:text-[#a435f0] transition-colors">
                                                {course.title}
                                            </h3>
                                            <p className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed">
                                                {course.short_description}
                                            </p>

                                            <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                                                <span className="font-medium text-gray-600">{course.instructor_name}</span>
                                            </div>

                                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                                                        </svg>
                                                        {course.total_lessons} lessons
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                                        </svg>
                                                        {course.duration_hours}h
                                                    </span>
                                                </div>
                                                <span className="font-bold text-lg text-gray-900">
                                                    {Number(course.price) === 0 ? 'Free' : `$${course.price}`}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
