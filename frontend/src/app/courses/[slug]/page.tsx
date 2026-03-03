'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { courseAPI, enrollmentAPI, quizAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface Lesson {
    id: number;
    title: string;
    content: string;
    video_url: string;
    order: number;
    duration_minutes: number;
}

interface QuizInfo {
    id: number;
    title: string;
    description: string;
    time_limit_minutes: number;
    passing_score: number;
    total_questions: number;
    total_points: number;
    best_score: number | null;
    attempts_used: number;
    max_attempts: number;
}

interface Course {
    id: number;
    title: string;
    slug: string;
    description: string;
    short_description: string;
    thumbnail: string | null;
    level: string;
    duration_hours: number;
    price: number;
    is_published: boolean;
    is_featured: boolean;
    instructor: number;
    instructor_name: string;
    instructor_bio: string;
    category_name: string | null;
    lessons: Lesson[];
    total_lessons: number;
    enrolled_count: number;
    is_enrolled: boolean;
    progress_percent: number | null;
}

const levelColors: Record<string, string> = {
    beginner: 'bg-green-50 text-green-700',
    intermediate: 'bg-amber-50 text-amber-700',
    advanced: 'bg-red-50 text-red-700',
};

export default function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);
    const [message, setMessage] = useState('');
    const [quizzes, setQuizzes] = useState<QuizInfo[]>([]);
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        fetchCourse();
        fetchQuizzes();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    const fetchQuizzes = async () => {
        try {
            const res = await quizAPI.courseQuizzes(slug);
            setQuizzes(res.data);
        } catch { /* silent */ }
    };

    const fetchCourse = async () => {
        try {
            const res = await courseAPI.detail(slug);
            setCourse(res.data);
        } catch {
            router.push('/courses');
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async () => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }
        setEnrolling(true);
        setMessage('');
        try {
            const res = await enrollmentAPI.enroll(slug);
            setMessage(res.data.message);
            fetchCourse();
        } catch (err: unknown) {
            const error = err as { response?: { data?: { error?: string } } };
            setMessage(error.response?.data?.error || 'Enrollment failed.');
        } finally {
            setEnrolling(false);
        }
    };

    const handleUnenroll = async () => {
        setEnrolling(true);
        try {
            await enrollmentAPI.unenroll(slug);
            setMessage('Successfully unenrolled.');
            fetchCourse();
        } catch {
            setMessage('Failed to unenroll.');
        } finally {
            setEnrolling(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />
                <div className="max-w-7xl mx-auto px-6 py-12">
                    <div className="animate-pulse space-y-6">
                        <div className="h-8 bg-gray-200 rounded-full w-1/4" />
                        <div className="h-12 bg-gray-200 rounded-2xl w-3/4" />
                        <div className="h-6 bg-gray-200 rounded-full w-1/2" />
                        <div className="grid lg:grid-cols-3 gap-8 mt-10">
                            <div className="lg:col-span-2 h-96 bg-gray-200 rounded-3xl" />
                            <div className="h-80 bg-gray-200 rounded-3xl" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!course) return null;

    return (
        <div className="min-h-screen bg-[#f7f9fa]">
            <Navbar />

            {/* Course Header */}
            <section className="bg-gradient-to-br from-gray-900 via-[#1a0f2e] to-[#0f0a1f] text-white py-16 relative overflow-hidden">
                <div className="orb w-[400px] h-[400px] bg-[#a435f0]/10 top-[-100px] right-[20%]" />
                <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
                    <div className="animate-fade-up">
                        {/* Breadcrumb */}
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
                            <Link href="/courses" className="hover:text-white transition-colors">Courses</Link>
                            <span>/</span>
                            {course.category_name && (
                                <>
                                    <span className="text-gray-500">{course.category_name}</span>
                                    <span>/</span>
                                </>
                            )}
                            <span className="text-gray-300">{course.title}</span>
                        </div>

                        <div className="flex items-center gap-3 mb-5">
                            <span className={`text-xs font-bold px-3 py-1.5 rounded-full capitalize ${levelColors[course.level] || ''}`}>
                                {course.level}
                            </span>
                            {course.is_featured && (
                                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-400 text-gray-900">
                                    ⭐ Featured
                                </span>
                            )}
                        </div>

                        <h1 className="text-3xl lg:text-[2.75rem] font-black mb-5 max-w-3xl leading-tight tracking-[-0.02em]">
                            {course.title}
                        </h1>
                        <p className="text-gray-400 text-lg max-w-2xl leading-relaxed mb-8">
                            {course.short_description}
                        </p>

                        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-400">
                            <span className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center text-white text-xs font-bold">
                                    {course.instructor_name.charAt(0)}
                                </div>
                                <span className="text-white font-medium">{course.instructor_name}</span>
                            </span>
                            <span className="flex items-center gap-1.5">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                                </svg>
                                {course.total_lessons} lessons
                            </span>
                            <span className="flex items-center gap-1.5">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                </svg>
                                {course.duration_hours} hours
                            </span>
                            <span className="flex items-center gap-1.5">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                                </svg>
                                {course.enrolled_count} enrolled
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-12">
                <div className="flex flex-col lg:flex-row gap-10">
                    {/* Left — Course Details */}
                    <div className="flex-1">
                        {/* Description */}
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 mb-8 animate-fade-up">
                            <h2 className="text-2xl font-bold text-gray-900 mb-5">About this course</h2>
                            <div className="text-gray-600 text-base leading-relaxed whitespace-pre-line">
                                {course.description}
                            </div>
                        </div>

                        {/* Instructor */}
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 mb-8 animate-fade-up delay-200">
                            <h2 className="text-2xl font-bold text-gray-900 mb-5">Instructor</h2>
                            <div className="flex items-center gap-5">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center text-white text-2xl font-black shadow-lg">
                                    {course.instructor_name.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-gray-900">{course.instructor_name}</p>
                                    <p className="text-gray-500 text-sm mt-1">{course.instructor_bio || 'Expert instructor on EduBridge'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Syllabus */}
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 animate-fade-up delay-300">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                Course Syllabus
                                <span className="text-base font-normal text-gray-400 ml-3">
                                    {course.total_lessons} lessons
                                </span>
                            </h2>
                            <div className="space-y-3">
                                {course.lessons.map((lesson, i) => (
                                    <div
                                        key={lesson.id}
                                        className="flex items-center gap-5 p-5 rounded-2xl border border-gray-100 hover:border-purple-100 hover:bg-purple-50/30 transition-all"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500 shrink-0">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-gray-900 text-base">{lesson.title}</p>
                                            {lesson.content && (
                                                <p className="text-sm text-gray-500 mt-1 line-clamp-1">{lesson.content}</p>
                                            )}
                                        </div>
                                        <span className="text-sm text-gray-400 shrink-0">{lesson.duration_minutes} min</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Quizzes */}
                        {quizzes.length > 0 && (
                            <div className="bg-white rounded-3xl p-8 border border-gray-100 mt-8 animate-fade-up delay-300">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                    Quizzes
                                    <span className="text-base font-normal text-gray-400 ml-3">
                                        {quizzes.length} quiz{quizzes.length > 1 ? 'zes' : ''}
                                    </span>
                                </h2>
                                <div className="space-y-4">
                                    {quizzes.map((qz) => (
                                        <div key={qz.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl border border-gray-100 hover:border-purple-100 hover:bg-purple-50/30 transition-all">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h4 className="font-semibold text-gray-900">{qz.title}</h4>
                                                    {qz.best_score !== null && (
                                                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${qz.best_score >= qz.passing_score
                                                            ? 'bg-green-50 text-green-700'
                                                            : 'bg-amber-50 text-amber-700'
                                                            }`}>
                                                            Best: {Math.round(qz.best_score)}%
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-4 text-sm text-gray-400 mt-1">
                                                    <span>{qz.total_questions} questions</span>
                                                    <span>{qz.time_limit_minutes} min</span>
                                                    <span>Pass: {qz.passing_score}%</span>
                                                    {qz.max_attempts > 0 && <span>{qz.attempts_used}/{qz.max_attempts} attempts</span>}
                                                </div>
                                            </div>
                                            {course.is_enrolled && (
                                                <Link
                                                    href={`/quiz/${slug}/${qz.id}`}
                                                    className="px-5 py-2.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold text-sm rounded-xl hover:opacity-90 transition-all shadow-md shadow-purple-500/20 shrink-0"
                                                >
                                                    {qz.best_score !== null ? 'Retake Quiz' : 'Start Quiz'}
                                                </Link>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right — Sidebar */}
                    <aside className="lg:w-[340px] shrink-0">
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 sticky top-24 animate-slide-right">
                            {/* Price */}
                            <div className="text-center mb-6">
                                <p className="text-4xl font-black text-gray-900">
                                    {Number(course.price) === 0 ? 'Free' : `$${course.price}`}
                                </p>
                            </div>

                            {/* Progress bar (if enrolled) */}
                            {course.is_enrolled && course.progress_percent !== null && (
                                <div className="mb-6">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="font-medium text-gray-700">Progress</span>
                                        <span className="font-bold text-[#a435f0]">{course.progress_percent}%</span>
                                    </div>
                                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-[#a435f0] to-[#5624d0] rounded-full transition-all duration-500"
                                            style={{ width: `${course.progress_percent}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Action Button */}
                            {message && (
                                <div className="mb-5 px-4 py-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-medium text-center animate-fade-in">
                                    {message}
                                </div>
                            )}

                            {course.is_enrolled ? (
                                <div className="space-y-3">
                                    <Link
                                        href={`/courses/${course.slug}/learn`}
                                        className="block w-full py-4 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold text-base rounded-2xl text-center hover:opacity-90 transition-all shadow-lg shadow-purple-500/25"
                                    >
                                        Continue Learning
                                    </Link>
                                    <Link
                                        href={`/certificate/${course.slug}`}
                                        className="block w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-sm rounded-2xl text-center hover:opacity-90 transition-all shadow-md shadow-amber-500/20"
                                    >
                                        🎓 Get Certificate
                                    </Link>
                                    <Link
                                        href={`/forum/${course.slug}`}
                                        className="block w-full py-3.5 border-2 border-[#a435f0] text-[#a435f0] font-bold text-sm rounded-2xl text-center hover:bg-purple-50 transition-all"
                                    >
                                        💬 Discussion Forum
                                    </Link>
                                    <button
                                        onClick={handleUnenroll}
                                        disabled={enrolling}
                                        className="w-full py-3 border-2 border-gray-200 text-gray-500 font-medium text-sm rounded-2xl hover:border-red-300 hover:text-red-500 transition-all disabled:opacity-50"
                                    >
                                        {enrolling ? 'Processing...' : 'Unenroll'}
                                    </button>
                                </div>
                            ) : user?.role === 'faculty' || user?.role === 'admin' ? (
                                <div className="text-center py-3 text-gray-500 text-sm">
                                    Only students can enroll in courses.
                                </div>
                            ) : (
                                <button
                                    onClick={handleEnroll}
                                    disabled={enrolling}
                                    className="w-full py-4 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold text-lg rounded-2xl hover:opacity-90 transition-all shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 disabled:opacity-50 flex items-center justify-center gap-3"
                                >
                                    {enrolling ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Enrolling...
                                        </>
                                    ) : (
                                        'Enroll Now — Free'
                                    )}
                                </button>
                            )}

                            {/* Course Info */}
                            <div className="mt-8 space-y-4">
                                <div className="flex justify-between py-3 border-b border-gray-100">
                                    <span className="text-gray-500 text-sm">Level</span>
                                    <span className="text-gray-900 font-semibold text-sm capitalize">{course.level}</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-100">
                                    <span className="text-gray-500 text-sm">Duration</span>
                                    <span className="text-gray-900 font-semibold text-sm">{course.duration_hours} hours</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-100">
                                    <span className="text-gray-500 text-sm">Lessons</span>
                                    <span className="text-gray-900 font-semibold text-sm">{course.total_lessons}</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-100">
                                    <span className="text-gray-500 text-sm">Enrolled</span>
                                    <span className="text-gray-900 font-semibold text-sm">{course.enrolled_count} students</span>
                                </div>
                                {course.category_name && (
                                    <div className="flex justify-between py-3">
                                        <span className="text-gray-500 text-sm">Category</span>
                                        <span className="text-gray-900 font-semibold text-sm">{course.category_name}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
