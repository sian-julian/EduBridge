'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { discussionAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface ThreadData {
    id: number;
    title: string;
    content: string;
    author: number;
    author_name: string;
    author_role: string;
    is_pinned: boolean;
    is_locked: boolean;
    reply_count: number;
    like_count: number;
    is_liked: boolean;
    last_activity: string;
    created_at: string;
}

export default function ForumPage({ params }: { params: Promise<{ courseSlug: string }> }) {
    const { courseSlug } = use(params);
    const [threads, setThreads] = useState<ThreadData[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showCreate, setShowCreate] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');
    const [creating, setCreating] = useState(false);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        fetchThreads();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [courseSlug]);

    const fetchThreads = async (q?: string) => {
        setLoading(true);
        try {
            const res = await discussionAPI.threads(courseSlug, q);
            setThreads(res.data);
        } catch { /* silent */ } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchThreads(search);
    };

    const handleCreateThread = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim() || !newContent.trim()) return;
        setCreating(true);
        try {
            await discussionAPI.createThread(courseSlug, { title: newTitle, content: newContent });
            setNewTitle('');
            setNewContent('');
            setShowCreate(false);
            fetchThreads();
        } catch { /* silent */ } finally {
            setCreating(false);
        }
    };

    const handleLike = async (threadId: number) => {
        if (!isAuthenticated) return;
        try {
            const res = await discussionAPI.toggleLike(courseSlug, { content_type: 'thread', object_id: threadId });
            setThreads(threads.map(t =>
                t.id === threadId
                    ? { ...t, is_liked: res.data.liked, like_count: t.like_count + (res.data.liked ? 1 : -1) }
                    : t
            ));
        } catch { /* silent */ }
    };

    const timeAgo = (dateStr: string) => {
        const diff = Date.now() - new Date(dateStr).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    };

    return (
        <div className="min-h-screen bg-[#f7f9fa]">
            <Navbar />
            <div className="max-w-4xl mx-auto px-6 sm:px-8 py-10">

                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 animate-fade-up">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                            <Link href="/courses" className="hover:text-[#a435f0]">Courses</Link>
                            <span>/</span>
                            <Link href={`/courses/${courseSlug}`} className="hover:text-[#a435f0]">Course</Link>
                            <span>/</span>
                            <span className="text-gray-600">Forum</span>
                        </div>
                        <h1 className="text-3xl font-black text-gray-900">Discussion Forum</h1>
                        <p className="text-gray-500 mt-1">{threads.length} thread{threads.length !== 1 ? 's' : ''}</p>
                    </div>
                    {isAuthenticated && (
                        <button
                            onClick={() => setShowCreate(!showCreate)}
                            className="px-6 py-3 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-purple-500/25 flex items-center gap-2"
                        >
                            {showCreate ? '✕ Cancel' : '+ New Thread'}
                        </button>
                    )}
                </div>

                {/* Create Thread Form */}
                {showCreate && (
                    <form onSubmit={handleCreateThread} className="bg-white rounded-3xl p-8 border border-gray-100 mb-8 animate-fade-up">
                        <h3 className="text-lg font-bold text-gray-900 mb-5">Start a New Discussion</h3>
                        <input
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="Thread title..."
                            className="w-full px-5 py-3.5 border-2 border-gray-200 rounded-2xl text-base focus:outline-none focus:border-[#a435f0] transition-colors mb-4"
                            required
                        />
                        <textarea
                            value={newContent}
                            onChange={(e) => setNewContent(e.target.value)}
                            placeholder="Write your post..."
                            rows={4}
                            className="w-full px-5 py-3.5 border-2 border-gray-200 rounded-2xl text-base focus:outline-none focus:border-[#a435f0] transition-colors mb-5 resize-none"
                            required
                        />
                        <button
                            type="submit"
                            disabled={creating}
                            className="px-8 py-3 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold rounded-2xl hover:opacity-90 transition-all disabled:opacity-50"
                        >
                            {creating ? 'Posting...' : 'Post Thread'}
                        </button>
                    </form>
                )}

                {/* Search */}
                <form onSubmit={handleSearch} className="mb-6 animate-fade-up delay-100">
                    <div className="relative">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search threads..."
                            className="w-full px-5 py-3.5 pl-12 border-2 border-gray-200 rounded-2xl text-base focus:outline-none focus:border-[#a435f0] transition-colors bg-white"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-4 top-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                        </svg>
                    </div>
                </form>

                {/* Thread List */}
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white rounded-3xl p-6 border border-gray-100 animate-pulse">
                                <div className="h-5 bg-gray-200 rounded-full w-2/3 mb-3" />
                                <div className="h-4 bg-gray-200 rounded-full w-1/2 mb-4" />
                                <div className="h-3 bg-gray-200 rounded-full w-1/4" />
                            </div>
                        ))}
                    </div>
                ) : threads.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 border border-gray-100 text-center animate-fade-up">
                        <div className="text-5xl mb-4">💬</div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No discussions yet</h3>
                        <p className="text-gray-500">Be the first to start a discussion!</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {threads.map((thread, i) => (
                            <Link
                                key={thread.id}
                                href={`/forum/${courseSlug}/${thread.id}`}
                                className={`block bg-white rounded-2xl p-6 border-2 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-500/5 transition-all animate-fade-up group ${thread.is_pinned ? 'border-amber-200 bg-amber-50/30' : 'border-gray-100'
                                    }`}
                                style={{ animationDelay: `${i * 60}ms` }}
                            >
                                <div className="flex items-start gap-4">
                                    {/* Avatar */}
                                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 ${thread.author_role === 'faculty' ? 'bg-gradient-to-br from-[#a435f0] to-[#5624d0]' : 'bg-gradient-to-br from-blue-500 to-indigo-500'
                                        }`}>
                                        {thread.author_name.charAt(0)}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap mb-1">
                                            {thread.is_pinned && (
                                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">📌 Pinned</span>
                                            )}
                                            {thread.is_locked && (
                                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-600">🔒 Locked</span>
                                            )}
                                        </div>
                                        <h3 className="font-bold text-gray-900 group-hover:text-[#a435f0] transition-colors text-lg leading-snug">
                                            {thread.title}
                                        </h3>
                                        <p className="text-gray-500 text-sm mt-1 line-clamp-1">{thread.content}</p>
                                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                                            <span className="flex items-center gap-1 font-medium">
                                                <span className={`${thread.author_role === 'faculty' ? 'text-[#a435f0]' : ''}`}>{thread.author_name}</span>
                                                {thread.author_role === 'faculty' && <span className="bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded text-[10px] font-bold">Instructor</span>}
                                            </span>
                                            <span>·</span>
                                            <span>{timeAgo(thread.created_at)}</span>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center gap-5 shrink-0 text-sm text-gray-400">
                                        <button
                                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleLike(thread.id); }}
                                            className={`flex items-center gap-1.5 transition-colors ${thread.is_liked ? 'text-red-500' : 'hover:text-red-400'}`}
                                        >
                                            {thread.is_liked ? '❤️' : '🤍'} {thread.like_count}
                                        </button>
                                        <span className="flex items-center gap-1.5">
                                            💬 {thread.reply_count}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
