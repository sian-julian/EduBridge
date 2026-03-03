'use client';

import React, { useState, useEffect, use, useCallback } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { discussionAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface ReplyData {
    id: number;
    content: string;
    author: number;
    author_name: string;
    author_role: string;
    like_count: number;
    is_liked: boolean;
    replies: ReplyData[];
    created_at: string;
}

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
    posts: ReplyData[];
    created_at: string;
}

export default function ThreadDetailPage({ params }: { params: Promise<{ courseSlug: string; threadId: string }> }) {
    const { courseSlug, threadId } = use(params);
    const [thread, setThread] = useState<ThreadData | null>(null);
    const [loading, setLoading] = useState(true);
    const [replyContent, setReplyContent] = useState('');
    const [replyingTo, setReplyingTo] = useState<number | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const { user, isAuthenticated } = useAuth();

    const fetchThread = useCallback(async () => {
        try {
            const res = await discussionAPI.threadDetail(courseSlug, Number(threadId));
            setThread(res.data);
        } catch { /* silent */ } finally {
            setLoading(false);
        }
    }, [courseSlug, threadId]);

    useEffect(() => {
        fetchThread();
    }, [fetchThread]);

    const handleReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyContent.trim() || !thread) return;
        setSubmitting(true);
        try {
            await discussionAPI.createPost(courseSlug, thread.id, {
                content: replyContent,
                ...(replyingTo !== null ? { parent: replyingTo } : {}),
            });
            setReplyContent('');
            setReplyingTo(null);
            fetchThread();
        } catch { /* silent */ } finally {
            setSubmitting(false);
        }
    };

    const handleThreadLike = async () => {
        if (!thread || !isAuthenticated) return;
        try {
            const res = await discussionAPI.toggleLike(courseSlug, { content_type: 'thread', object_id: thread.id });
            setThread({
                ...thread,
                is_liked: res.data.liked,
                like_count: thread.like_count + (res.data.liked ? 1 : -1),
            });
        } catch { /* silent */ }
    };

    const handlePostLike = async (postId: number) => {
        if (!isAuthenticated) return;
        try {
            await discussionAPI.toggleLike(courseSlug, { content_type: 'post', object_id: postId });
            fetchThread();
        } catch { /* silent */ }
    };

    const handleDeletePost = async (postId: number) => {
        if (!thread) return;
        try {
            await discussionAPI.deletePost(courseSlug, thread.id, postId);
            fetchThread();
        } catch { /* silent */ }
    };

    const handleModerate = async (action: string) => {
        if (!thread) return;
        try {
            const res = await discussionAPI.moderate(courseSlug, thread.id, action);
            setThread({ ...thread, is_pinned: res.data.is_pinned, is_locked: res.data.is_locked });
        } catch { /* silent */ }
    };

    const handleDeleteThread = async () => {
        if (!thread) return;
        try {
            await discussionAPI.deleteThread(courseSlug, thread.id);
            window.location.href = `/forum/${courseSlug}`;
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

    const isModerator = user?.role === 'admin' || user?.role === 'faculty';

    // ===== LOADING =====
    if (loading) {
        return (
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />
                <div className="max-w-4xl mx-auto px-6 py-16 text-center">
                    <div className="w-12 h-12 border-4 border-purple-200 border-t-[#a435f0] rounded-full animate-spin mx-auto mb-6" />
                    <p className="text-gray-500 text-lg">Loading thread...</p>
                </div>
            </div>
        );
    }

    if (!thread) {
        return (
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />
                <div className="max-w-4xl mx-auto px-6 py-16 text-center">
                    <div className="text-5xl mb-4">🔍</div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">Thread not found</h2>
                    <Link href={`/forum/${courseSlug}`} className="text-[#a435f0] hover:underline font-medium">
                        Back to Forum
                    </Link>
                </div>
            </div>
        );
    }

    // ===== POST RENDERER =====
    const renderPost = (post: ReplyData, depth: number = 0) => (
        <div key={post.id} className="animate-fade-up" style={{ marginLeft: `${depth * 24}px` }}>
            <div className={`p-5 rounded-2xl border-2 ${depth > 0 ? 'border-gray-100 bg-gray-50/50' : 'border-gray-100 bg-white'} mb-3`}>
                <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 ${post.author_role === 'faculty' ? 'bg-gradient-to-br from-[#a435f0] to-[#5624d0]' : 'bg-gradient-to-br from-blue-500 to-indigo-500'
                        }`}>
                        {post.author_name.charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="font-bold text-gray-900 text-sm">{post.author_name}</span>
                            {post.author_role === 'faculty' && (
                                <span className="bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded text-[10px] font-bold">Instructor</span>
                            )}
                            <span className="text-gray-400 text-xs">{timeAgo(post.created_at)}</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>

                        {/* Actions */}
                        <div className="flex items-center gap-4 mt-3">
                            <button
                                onClick={() => handlePostLike(post.id)}
                                className={`text-xs flex items-center gap-1 transition-colors ${post.is_liked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'}`}
                            >
                                {post.is_liked ? '❤️' : '🤍'} {post.like_count}
                            </button>
                            {isAuthenticated && !thread.is_locked && (
                                <button
                                    onClick={() => { setReplyingTo(post.id); setReplyContent(''); }}
                                    className="text-xs text-gray-400 hover:text-[#a435f0] transition-colors font-medium"
                                >
                                    ↩ Reply
                                </button>
                            )}
                            {(user?.id === post.author || isModerator) && (
                                <button
                                    onClick={() => handleDeletePost(post.id)}
                                    className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                                >
                                    🗑 Delete
                                </button>
                            )}
                        </div>

                        {/* Inline reply form */}
                        {replyingTo === post.id && (
                            <form onSubmit={handleReply} className="mt-3 flex gap-2">
                                <input
                                    type="text"
                                    value={replyContent}
                                    onChange={(e) => setReplyContent(e.target.value)}
                                    placeholder={`Reply to ${post.author_name}...`}
                                    className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#a435f0] transition-colors"
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2.5 bg-[#a435f0] text-white font-bold text-sm rounded-xl hover:opacity-90 disabled:opacity-50"
                                >
                                    {submitting ? '...' : 'Reply'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setReplyingTo(null)}
                                    className="px-3 py-2.5 text-gray-400 hover:text-gray-600 text-sm"
                                >
                                    ✕
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
            {post.replies && post.replies.map(r => renderPost(r, depth + 1))}
        </div>
    );

    return (
        <div className="min-h-screen bg-[#f7f9fa]">
            <Navbar />
            <div className="max-w-4xl mx-auto px-6 sm:px-8 py-10">

                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-6 animate-fade-up">
                    <Link href={`/courses/${courseSlug}`} className="hover:text-[#a435f0]">Course</Link>
                    <span>/</span>
                    <Link href={`/forum/${courseSlug}`} className="hover:text-[#a435f0]">Forum</Link>
                    <span>/</span>
                    <span className="text-gray-600 truncate max-w-[200px]">{thread.title}</span>
                </div>

                {/* Thread Header */}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 mb-6 animate-fade-up">
                    <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shrink-0 ${thread.author_role === 'faculty' ? 'bg-gradient-to-br from-[#a435f0] to-[#5624d0]' : 'bg-gradient-to-br from-blue-500 to-indigo-500'
                            }`}>
                            {thread.author_name.charAt(0)}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                                {thread.is_pinned && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">📌 Pinned</span>}
                                {thread.is_locked && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-600">🔒 Locked</span>}
                            </div>
                            <h1 className="text-2xl font-black text-gray-900 mb-2">{thread.title}</h1>
                            <div className="flex items-center gap-3 text-sm text-gray-400 mb-4">
                                <span className="font-medium text-gray-600">{thread.author_name}</span>
                                {thread.author_role === 'faculty' && <span className="bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded text-[10px] font-bold">Instructor</span>}
                                <span>·</span>
                                <span>{timeAgo(thread.created_at)}</span>
                            </div>
                            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{thread.content}</p>

                            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
                                <button
                                    onClick={handleThreadLike}
                                    className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${thread.is_liked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'}`}
                                >
                                    {thread.is_liked ? '❤️' : '🤍'} {thread.like_count} Like{thread.like_count !== 1 ? 's' : ''}
                                </button>
                                <span className="text-gray-400 text-sm">💬 {thread.posts.length} Repl{thread.posts.length !== 1 ? 'ies' : 'y'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Moderation Controls */}
                    {isModerator && (
                        <div className="mt-6 pt-4 border-t border-gray-100">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Moderation</p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => handleModerate(thread.is_pinned ? 'unpin' : 'pin')}
                                    className="px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-medium hover:border-amber-300 hover:text-amber-600 transition-all"
                                >
                                    {thread.is_pinned ? '📌 Unpin' : '📌 Pin'}
                                </button>
                                <button
                                    onClick={() => handleModerate(thread.is_locked ? 'unlock' : 'lock')}
                                    className="px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-medium hover:border-red-300 hover:text-red-600 transition-all"
                                >
                                    {thread.is_locked ? '🔓 Unlock' : '🔒 Lock'}
                                </button>
                                <button
                                    onClick={handleDeleteThread}
                                    className="px-4 py-2 border-2 border-red-200 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all"
                                >
                                    🗑 Delete Thread
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Replies */}
                {thread.posts.length > 0 && (
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 animate-fade-up">Replies</h3>
                        {thread.posts.map(post => renderPost(post))}
                    </div>
                )}

                {/* Reply Form */}
                {isAuthenticated && !thread.is_locked ? (
                    <form onSubmit={(e) => { setReplyingTo(null); handleReply(e); }} className="bg-white rounded-3xl p-6 border border-gray-100 animate-fade-up">
                        <h4 className="font-bold text-gray-900 mb-4">Add a Reply</h4>
                        <textarea
                            value={replyingTo === null ? replyContent : ''}
                            onChange={(e) => { setReplyingTo(null); setReplyContent(e.target.value); }}
                            placeholder="Write your reply..."
                            rows={3}
                            className="w-full px-5 py-3.5 border-2 border-gray-200 rounded-2xl text-base focus:outline-none focus:border-[#a435f0] transition-colors resize-none mb-4"
                        />
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-8 py-3 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold rounded-2xl hover:opacity-90 transition-all disabled:opacity-50 shadow-lg shadow-purple-500/25"
                        >
                            {submitting ? 'Posting...' : 'Post Reply'}
                        </button>
                    </form>
                ) : thread.is_locked ? (
                    <div className="bg-gray-50 rounded-3xl p-6 border border-gray-200 text-center">
                        <p className="text-gray-500 font-medium">🔒 This thread is locked. No new replies can be added.</p>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
