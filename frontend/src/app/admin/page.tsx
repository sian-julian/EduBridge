'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import { adminAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

type Tab = 'overview' | 'users' | 'courses' | 'logs';

interface OverviewData {
    users: { total: number; new_30d: number; new_7d: number; roles: Record<string, number> };
    courses: { total: number; published: number; unpublished: number };
    enrollments: { total: number; new_30d: number };
    certificates: number;
    quizzes: { total_attempts: number; pass_rate: number };
    categories: { id: number; name: string; course_count: number; enrollment_count: number }[];
}

interface UserData {
    id: number; username: string; email: string; first_name: string; last_name: string;
    role: string; is_active: boolean; date_joined: string; last_login: string | null;
    enrollment_count: number | null; course_count: number | null;
}

interface CourseData {
    id: number; title: string; slug: string; category: string; instructor: string;
    level: string; is_published: boolean; enrollment_count: number; lesson_count: number;
    average_rating: number | null; created_at: string;
}

interface LogData {
    id: number; level: string; category: string; message: string;
    user: string | null; ip_address: string | null; created_at: string;
}

export default function AdminDashboard() {
    const [tab, setTab] = useState<Tab>('overview');
    const [overview, setOverview] = useState<OverviewData | null>(null);
    const [users, setUsers] = useState<UserData[]>([]);
    const [courses, setCourses] = useState<CourseData[]>([]);
    const [logs, setLogs] = useState<LogData[]>([]);
    const [loading, setLoading] = useState(true);
    const [userSearch, setUserSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [courseSearch, setCourseSearch] = useState('');
    const [logFilter, setLogFilter] = useState('');
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user && user.role !== 'admin') {
            router.push('/dashboard');
        }
    }, [user, router]);

    const fetchOverview = useCallback(async () => {
        setLoading(true);
        try { const res = await adminAPI.overview(); setOverview(res.data); }
        catch { /* silent */ } finally { setLoading(false); }
    }, []);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (userSearch) params.set('search', userSearch);
        if (roleFilter) params.set('role', roleFilter);
        try { const res = await adminAPI.listUsers(params.toString()); setUsers(res.data.users); }
        catch { /* silent */ } finally { setLoading(false); }
    }, [userSearch, roleFilter]);

    const fetchCourses = useCallback(async () => {
        setLoading(true);
        const params = courseSearch ? `search=${courseSearch}` : '';
        try { const res = await adminAPI.listCourses(params); setCourses(res.data.courses); }
        catch { /* silent */ } finally { setLoading(false); }
    }, [courseSearch]);

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        const params = logFilter ? `level=${logFilter}` : '';
        try { const res = await adminAPI.logs(params); setLogs(res.data.logs); }
        catch { /* silent */ } finally { setLoading(false); }
    }, [logFilter]);

    useEffect(() => {
        if (tab === 'overview') fetchOverview();
        else if (tab === 'users') fetchUsers();
        else if (tab === 'courses') fetchCourses();
        else if (tab === 'logs') fetchLogs();
    }, [tab, fetchOverview, fetchUsers, fetchCourses, fetchLogs]);

    const handleRoleChange = async (userId: number, newRole: string) => {
        try {
            await adminAPI.updateUser(userId, { role: newRole });
            fetchUsers();
        } catch { /* silent */ }
    };

    const handleToggleActive = async (userId: number, current: boolean) => {
        try {
            await adminAPI.updateUser(userId, { is_active: !current });
            fetchUsers();
        } catch { /* silent */ }
    };

    const handleCourseAction = async (courseId: number, action: string) => {
        try {
            await adminAPI.manageCourse(courseId, action);
            fetchCourses();
        } catch { /* silent */ }
    };

    const tabs: { key: Tab; label: string; icon: string }[] = [
        { key: 'overview', label: 'Overview', icon: '📊' },
        { key: 'users', label: 'Users', icon: '👥' },
        { key: 'courses', label: 'Courses', icon: '📚' },
        { key: 'logs', label: 'System Logs', icon: '📋' },
    ];

    const timeAgo = (d: string) => {
        const diff = Date.now() - new Date(d).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        return `${Math.floor(hrs / 24)}d ago`;
    };

    if (user?.role !== 'admin') return null;

    return (
        <div className="min-h-screen bg-[#f7f9fa]">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10">
                {/* Header */}
                <div className="mb-8 animate-fade-up">
                    <h1 className="text-3xl font-black text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">Manage users, courses, and monitor platform activity</p>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-2 mb-8 bg-white rounded-2xl p-1.5 border border-gray-100 w-fit animate-fade-up">
                    {tabs.map(t => (
                        <button
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === t.key
                                    ? 'bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white shadow-lg shadow-purple-500/25'
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            {t.icon} {t.label}
                        </button>
                    ))}
                </div>

                {/* ===== OVERVIEW TAB ===== */}
                {tab === 'overview' && (
                    <div className="animate-fade-up">
                        {loading || !overview ? (
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse">
                                        <div className="h-4 bg-gray-200 rounded-full w-1/2 mb-3" />
                                        <div className="h-8 bg-gray-200 rounded-full w-2/3" />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <>
                                {/* Stat Cards */}
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                                    {[
                                        { label: 'Total Users', value: overview.users.total, sub: `+${overview.users.new_7d} this week`, icon: '👥', color: 'from-blue-500 to-indigo-600' },
                                        { label: 'Total Courses', value: overview.courses.total, sub: `${overview.courses.published} published`, icon: '📚', color: 'from-emerald-500 to-teal-600' },
                                        { label: 'Enrollments', value: overview.enrollments.total, sub: `+${overview.enrollments.new_30d} this month`, icon: '🎓', color: 'from-purple-500 to-violet-600' },
                                        { label: 'Certificates', value: overview.certificates, sub: `${overview.quizzes.pass_rate}% quiz pass rate`, icon: '🏆', color: 'from-amber-500 to-orange-600' },
                                    ].map((s, i) => (
                                        <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-all">
                                            <div className="flex items-center justify-between mb-3">
                                                <span className="text-sm font-medium text-gray-500">{s.label}</span>
                                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg`}>
                                                    {s.icon}
                                                </div>
                                            </div>
                                            <p className="text-3xl font-black text-gray-900">{s.value.toLocaleString()}</p>
                                            <p className="text-xs text-gray-400 mt-1">{s.sub}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Role Breakdown + Category Stats */}
                                <div className="grid lg:grid-cols-2 gap-6">
                                    {/* Role Breakdown */}
                                    <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                        <h3 className="font-bold text-gray-900 mb-4">User Role Breakdown</h3>
                                        <div className="space-y-3">
                                            {Object.entries(overview.users.roles).map(([role, count]) => (
                                                <div key={role} className="flex items-center gap-3">
                                                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold ${role === 'admin' ? 'bg-red-500' : role === 'faculty' ? 'bg-purple-500' : 'bg-blue-500'
                                                        }`}>
                                                        {role === 'admin' ? '🛡' : role === 'faculty' ? '👨‍🏫' : '🎒'}
                                                    </span>
                                                    <div className="flex-1">
                                                        <div className="flex justify-between text-sm mb-1">
                                                            <span className="font-medium text-gray-700 capitalize">{role}s</span>
                                                            <span className="font-bold text-gray-900">{count}</span>
                                                        </div>
                                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${role === 'admin' ? 'bg-red-500' : role === 'faculty' ? 'bg-purple-500' : 'bg-blue-500'}`}
                                                                style={{ width: `${(count / overview.users.total) * 100}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Category Stats */}
                                    <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                        <h3 className="font-bold text-gray-900 mb-4">Category Performance</h3>
                                        <div className="space-y-3">
                                            {overview.categories.slice(0, 6).map(cat => (
                                                <div key={cat.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                                    <div>
                                                        <p className="font-medium text-gray-900 text-sm">{cat.name}</p>
                                                        <p className="text-xs text-gray-400">{cat.course_count} course{cat.course_count !== 1 ? 's' : ''}</p>
                                                    </div>
                                                    <span className="text-sm font-bold text-[#a435f0]">{cat.enrollment_count} enrolled</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* ===== USERS TAB ===== */}
                {tab === 'users' && (
                    <div className="animate-fade-up">
                        {/* Filters */}
                        <div className="flex flex-wrap gap-3 mb-6">
                            <input
                                type="text"
                                value={userSearch}
                                onChange={e => setUserSearch(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && fetchUsers()}
                                placeholder="Search users..."
                                className="px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#a435f0] transition-colors w-64"
                            />
                            <select
                                value={roleFilter}
                                onChange={e => { setRoleFilter(e.target.value); }}
                                className="px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#a435f0] bg-white"
                            >
                                <option value="">All Roles</option>
                                <option value="student">Students</option>
                                <option value="faculty">Faculty</option>
                                <option value="admin">Admins</option>
                            </select>
                            <button onClick={fetchUsers} className="px-5 py-2.5 bg-[#a435f0] text-white rounded-xl text-sm font-bold hover:opacity-90">
                                Search
                            </button>
                        </div>

                        {/* User Table */}
                        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            <th className="px-5 py-4">User</th>
                                            <th className="px-5 py-4">Role</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4">Joined</th>
                                            <th className="px-5 py-4">Activity</th>
                                            <th className="px-5 py-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {users.map(u => (
                                            <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold ${u.role === 'admin' ? 'bg-red-500' : u.role === 'faculty' ? 'bg-gradient-to-br from-[#a435f0] to-[#5624d0]' : 'bg-blue-500'
                                                            }`}>
                                                            {(u.first_name || u.username).charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 text-sm">{u.first_name} {u.last_name || u.username}</p>
                                                            <p className="text-xs text-gray-400">{u.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <select
                                                        value={u.role}
                                                        onChange={e => handleRoleChange(u.id, e.target.value)}
                                                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border-0 cursor-pointer ${u.role === 'admin' ? 'bg-red-50 text-red-700' : u.role === 'faculty' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                                                            }`}
                                                    >
                                                        <option value="student">Student</option>
                                                        <option value="faculty">Faculty</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${u.is_active ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                                                        }`}>
                                                        {u.is_active ? '● Active' : '● Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-sm text-gray-500">
                                                    {new Date(u.date_joined).toLocaleDateString()}
                                                </td>
                                                <td className="px-5 py-4 text-sm text-gray-400">
                                                    {u.enrollment_count !== null && `${u.enrollment_count} enrolled`}
                                                    {u.course_count !== null && `${u.course_count} courses`}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <button
                                                        onClick={() => handleToggleActive(u.id, u.is_active)}
                                                        className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${u.is_active
                                                                ? 'text-red-600 hover:bg-red-50'
                                                                : 'text-green-600 hover:bg-green-50'
                                                            }`}
                                                    >
                                                        {u.is_active ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {users.length === 0 && !loading && (
                                <div className="text-center py-12 text-gray-400">No users found.</div>
                            )}
                        </div>
                    </div>
                )}

                {/* ===== COURSES TAB ===== */}
                {tab === 'courses' && (
                    <div className="animate-fade-up">
                        {/* Search */}
                        <div className="flex gap-3 mb-6">
                            <input
                                type="text"
                                value={courseSearch}
                                onChange={e => setCourseSearch(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && fetchCourses()}
                                placeholder="Search courses..."
                                className="px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#a435f0] transition-colors w-64"
                            />
                            <button onClick={fetchCourses} className="px-5 py-2.5 bg-[#a435f0] text-white rounded-xl text-sm font-bold hover:opacity-90">
                                Search
                            </button>
                        </div>

                        {/* Course Table */}
                        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            <th className="px-5 py-4">Course</th>
                                            <th className="px-5 py-4">Instructor</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4">Stats</th>
                                            <th className="px-5 py-4">Rating</th>
                                            <th className="px-5 py-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {courses.map(c => (
                                            <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-5 py-4">
                                                    <div>
                                                        <p className="font-bold text-gray-900 text-sm">{c.title}</p>
                                                        <div className="flex gap-2 mt-1">
                                                            <span className="text-xs text-[#a435f0] bg-purple-50 px-2 py-0.5 rounded font-medium">{c.category}</span>
                                                            <span className="text-xs text-gray-500 capitalize">{c.level}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-sm text-gray-600">{c.instructor}</td>
                                                <td className="px-5 py-4">
                                                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${c.is_published ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'
                                                        }`}>
                                                        {c.is_published ? '✓ Published' : '⏸ Draft'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-sm text-gray-500">
                                                    <div>{c.enrollment_count} enrolled</div>
                                                    <div className="text-xs text-gray-400">{c.lesson_count} lessons</div>
                                                </td>
                                                <td className="px-5 py-4 text-sm">
                                                    {c.average_rating ? (
                                                        <span className="flex items-center gap-1">
                                                            <span className="text-amber-500">★</span>
                                                            <span className="font-bold">{c.average_rating}</span>
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400 text-xs">No ratings</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleCourseAction(c.id, c.is_published ? 'unpublish' : 'publish')}
                                                            className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${c.is_published
                                                                    ? 'text-yellow-600 hover:bg-yellow-50'
                                                                    : 'text-green-600 hover:bg-green-50'
                                                                }`}
                                                        >
                                                            {c.is_published ? 'Unpublish' : 'Publish'}
                                                        </button>
                                                        <button
                                                            onClick={() => { if (confirm('Delete this course?')) handleCourseAction(c.id, 'delete'); }}
                                                            className="text-xs font-bold px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {courses.length === 0 && !loading && (
                                <div className="text-center py-12 text-gray-400">No courses found.</div>
                            )}
                        </div>
                    </div>
                )}

                {/* ===== LOGS TAB ===== */}
                {tab === 'logs' && (
                    <div className="animate-fade-up">
                        {/* Filters */}
                        <div className="flex gap-3 mb-6">
                            <select
                                value={logFilter}
                                onChange={e => setLogFilter(e.target.value)}
                                className="px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#a435f0] bg-white"
                            >
                                <option value="">All Levels</option>
                                <option value="info">Info</option>
                                <option value="action">Action</option>
                                <option value="warning">Warning</option>
                                <option value="error">Error</option>
                            </select>
                        </div>

                        {/* Log Entries */}
                        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                            {logs.length > 0 ? (
                                <div className="divide-y divide-gray-50">
                                    {logs.map(log => (
                                        <div key={log.id} className="px-6 py-4 hover:bg-gray-50/50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <span className={`w-2 h-2 rounded-full shrink-0 ${log.level === 'error' ? 'bg-red-500' :
                                                        log.level === 'warning' ? 'bg-yellow-500' :
                                                            log.level === 'action' ? 'bg-blue-500' : 'bg-green-500'
                                                    }`} />
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${log.level === 'error' ? 'bg-red-50 text-red-600' :
                                                        log.level === 'warning' ? 'bg-yellow-50 text-yellow-600' :
                                                            log.level === 'action' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'
                                                    }`}>
                                                    {log.level}
                                                </span>
                                                <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{log.category}</span>
                                                <p className="text-sm text-gray-700 flex-1">{log.message}</p>
                                                <div className="text-right shrink-0">
                                                    <p className="text-xs text-gray-400">{timeAgo(log.created_at)}</p>
                                                    {log.user && <p className="text-xs text-gray-500 font-medium">{log.user}</p>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16">
                                    <div className="text-4xl mb-3">📋</div>
                                    <p className="text-gray-500 font-medium">No system logs yet</p>
                                    <p className="text-gray-400 text-sm mt-1">Administrative actions will appear here</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
