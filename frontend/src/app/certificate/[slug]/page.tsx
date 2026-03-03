'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { certificateAPI } from '@/lib/api';

interface CertificateData {
    id: number;
    certificate_id: string;
    student_name: string;
    course_title: string;
    instructor_name: string;
    issued_at: string;
}

export default function CertificatePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const [eligible, setEligible] = useState(false);
    const [message, setMessage] = useState('');
    const [hasCertificate, setHasCertificate] = useState(false);
    const [certificate, setCertificate] = useState<CertificateData | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        checkEligibility();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    const checkEligibility = async () => {
        try {
            const res = await certificateAPI.checkEligibility(slug);
            setEligible(res.data.eligible);
            setMessage(res.data.message);
            setHasCertificate(res.data.has_certificate);
            if (res.data.certificate) setCertificate(res.data.certificate);
        } catch {
            setMessage('Unable to check eligibility.');
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const res = await certificateAPI.generate(slug);
            setCertificate(res.data.certificate);
            setHasCertificate(true);
            setMessage(res.data.message);
        } catch (err: unknown) {
            const apiErr = err as { response?: { data?: { error?: string } } };
            setMessage(apiErr.response?.data?.error || 'Failed to generate certificate.');
        } finally {
            setGenerating(false);
        }
    };

    const handleDownload = async () => {
        if (!certificate) return;
        setDownloading(true);
        try {
            const res = await certificateAPI.download(certificate.certificate_id);
            const blob = new Blob([res.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `EduBridge_Certificate_${certificate.course_title.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch {
            setMessage('Download failed. Please try again.');
        } finally {
            setDownloading(false);
        }
    };

    const shareUrl = certificate
        ? `${typeof window !== 'undefined' ? window.location.origin : ''}/certificate/verify/${certificate.certificate_id}`
        : '';

    const copyShareLink = () => {
        navigator.clipboard.writeText(shareUrl);
        setMessage('Verification link copied to clipboard!');
        setTimeout(() => setMessage(''), 3000);
    };

    if (loading) {
        return (
            <ProtectedRoute allowedRoles={['student']}>
                <div className="min-h-screen bg-[#f7f9fa]">
                    <Navbar />
                    <div className="max-w-3xl mx-auto px-6 py-16 text-center">
                        <div className="w-12 h-12 border-4 border-purple-200 border-t-[#a435f0] rounded-full animate-spin mx-auto mb-6" />
                        <p className="text-gray-500 text-lg">Checking eligibility...</p>
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute allowedRoles={['student']}>
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />
                <div className="max-w-3xl mx-auto px-6 sm:px-8 py-12">

                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2 text-sm text-gray-400 mb-8 animate-fade-up">
                        <Link href="/courses" className="hover:text-[#a435f0] transition-colors">Courses</Link>
                        <span>/</span>
                        <Link href={`/courses/${slug}`} className="hover:text-[#a435f0] transition-colors">Course</Link>
                        <span>/</span>
                        <span className="text-gray-600">Certificate</span>
                    </div>

                    {/* Main Card */}
                    {hasCertificate && certificate ? (
                        /* === HAS CERTIFICATE === */
                        <div className="animate-fade-up">
                            {/* Certificate Preview */}
                            <div className="bg-gradient-to-br from-[#a435f0] via-[#7c3aed] to-[#5624d0] rounded-3xl p-10 text-center text-white mb-8 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                                    <div className="absolute top-6 left-6 w-40 h-40 border-2 border-white rounded-full" />
                                    <div className="absolute bottom-6 right-6 w-32 h-32 border-2 border-white rounded-full" />
                                </div>
                                <div className="relative">
                                    <div className="text-6xl mb-4">🎓</div>
                                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/70 mb-2">Certificate of Completion</p>
                                    <h2 className="text-3xl font-black mb-3">{certificate.course_title}</h2>
                                    <p className="text-white/80 text-lg mb-2">Awarded to</p>
                                    <p className="text-2xl font-bold">{certificate.student_name}</p>
                                    <p className="text-white/60 text-sm mt-4">
                                        Issued on {new Date(certificate.issued_at).toLocaleDateString('en-US', {
                                            year: 'numeric', month: 'long', day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="bg-white rounded-3xl p-8 border border-gray-100">
                                <h3 className="text-xl font-bold text-gray-900 mb-6">Your Certificate</h3>

                                <div className="grid sm:grid-cols-2 gap-4 mb-8">
                                    {/* Download */}
                                    <button
                                        onClick={handleDownload}
                                        disabled={downloading}
                                        className="flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-purple-500/25 disabled:opacity-50"
                                    >
                                        {downloading ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Downloading...
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                                </svg>
                                                Download PDF
                                            </>
                                        )}
                                    </button>

                                    {/* Share */}
                                    <button
                                        onClick={copyShareLink}
                                        className="flex items-center justify-center gap-3 py-4 border-2 border-gray-200 text-gray-700 font-bold rounded-2xl hover:border-[#a435f0] hover:text-[#a435f0] transition-all"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
                                        </svg>
                                        Copy Verification Link
                                    </button>
                                </div>

                                {/* Certificate Details */}
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between py-3 border-b border-gray-100">
                                        <span className="text-gray-500">Certificate ID</span>
                                        <span className="font-mono text-gray-700 text-xs">{certificate.certificate_id}</span>
                                    </div>
                                    <div className="flex justify-between py-3 border-b border-gray-100">
                                        <span className="text-gray-500">Instructor</span>
                                        <span className="font-semibold text-gray-900">{certificate.instructor_name}</span>
                                    </div>
                                    <div className="flex justify-between py-3">
                                        <span className="text-gray-500">Verification URL</span>
                                        <Link href={shareUrl} className="text-[#a435f0] hover:underline text-xs break-all max-w-[200px] text-right">
                                            {shareUrl}
                                        </Link>
                                    </div>
                                </div>

                                {message && (
                                    <div className="mt-6 px-4 py-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-medium text-center animate-fade-in">
                                        {message}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        /* === NO CERTIFICATE YET === */
                        <div className="bg-white rounded-3xl p-10 border border-gray-100 text-center animate-fade-up">
                            <div className="text-6xl mb-6">{eligible ? '🏆' : '📋'}</div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-3">
                                {eligible ? 'You\'re Ready for Your Certificate!' : 'Certificate Eligibility'}
                            </h2>
                            <p className={`text-lg mb-8 ${eligible ? 'text-green-600' : 'text-gray-500'}`}>
                                {message}
                            </p>

                            {eligible ? (
                                <button
                                    onClick={handleGenerate}
                                    disabled={generating}
                                    className="px-10 py-4 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold text-lg rounded-2xl hover:opacity-90 transition-all shadow-xl shadow-purple-500/25 disabled:opacity-50 inline-flex items-center gap-3"
                                >
                                    {generating ? (
                                        <>
                                            <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>🎓 Generate My Certificate</>
                                    )}
                                </button>
                            ) : (
                                <Link
                                    href={`/courses/${slug}`}
                                    className="inline-block px-8 py-3.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-purple-500/25"
                                >
                                    Back to Course
                                </Link>
                            )}

                            {/* Requirements checklist */}
                            <div className="mt-10 text-left max-w-md mx-auto">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Requirements</h4>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 text-sm">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${eligible ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>✓</div>
                                        <span className="text-gray-600">Enroll in the course</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${eligible ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>✓</div>
                                        <span className="text-gray-600">Complete all lessons</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${eligible ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>✓</div>
                                        <span className="text-gray-600">Pass all quizzes</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </ProtectedRoute>
    );
}
