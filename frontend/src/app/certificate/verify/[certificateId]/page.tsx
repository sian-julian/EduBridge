'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { certificateAPI } from '@/lib/api';

interface VerifyData {
    certificate_id: string;
    student_name: string;
    course_title: string;
    instructor_name: string;
    issued_at: string;
}

export default function VerifyCertificatePage({ params }: { params: Promise<{ certificateId: string }> }) {
    const { certificateId } = use(params);
    const [valid, setValid] = useState<boolean | null>(null);
    const [certificate, setCertificate] = useState<VerifyData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verify = async () => {
            try {
                const res = await certificateAPI.verify(certificateId);
                setValid(res.data.valid);
                setCertificate(res.data.certificate);
            } catch {
                setValid(false);
            } finally {
                setLoading(false);
            }
        };
        verify();
    }, [certificateId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />
                <div className="max-w-2xl mx-auto px-6 py-16 text-center">
                    <div className="w-12 h-12 border-4 border-purple-200 border-t-[#a435f0] rounded-full animate-spin mx-auto mb-6" />
                    <p className="text-gray-500 text-lg">Verifying certificate...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f7f9fa]">
            <Navbar />
            <div className="max-w-2xl mx-auto px-6 sm:px-8 py-12">

                {valid && certificate ? (
                    /* === VALID CERTIFICATE === */
                    <div className="animate-fade-up">
                        {/* Status Banner */}
                        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-8 text-center text-white mb-8">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-black mb-2">Verified Certificate</h2>
                            <p className="text-white/80">This certificate is authentic and issued by EduBridge.</p>
                        </div>

                        {/* Certificate Details */}
                        <div className="bg-white rounded-3xl p-8 border border-gray-100">
                            <h3 className="text-xl font-bold text-gray-900 mb-6">Certificate Details</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between py-3 border-b border-gray-100">
                                    <span className="text-gray-500">Recipient</span>
                                    <span className="font-bold text-gray-900">{certificate.student_name}</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-100">
                                    <span className="text-gray-500">Course</span>
                                    <span className="font-bold text-gray-900">{certificate.course_title}</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-100">
                                    <span className="text-gray-500">Instructor</span>
                                    <span className="font-semibold text-gray-700">{certificate.instructor_name}</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-100">
                                    <span className="text-gray-500">Issued On</span>
                                    <span className="font-semibold text-gray-700">
                                        {new Date(certificate.issued_at).toLocaleDateString('en-US', {
                                            year: 'numeric', month: 'long', day: 'numeric'
                                        })}
                                    </span>
                                </div>
                                <div className="flex justify-between py-3">
                                    <span className="text-gray-500">Certificate ID</span>
                                    <span className="font-mono text-xs text-gray-500">{certificate.certificate_id}</span>
                                </div>
                            </div>

                            {/* EduBridge Branding */}
                            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                                <p className="text-sm text-gray-400">Issued by</p>
                                <p className="text-lg font-black text-[#a435f0]">EduBridge</p>
                                <p className="text-xs text-gray-400 mt-1">Decentralized Learning Platform</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* === INVALID CERTIFICATE === */
                    <div className="bg-white rounded-3xl p-10 border border-gray-100 text-center animate-fade-up">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">Certificate Not Found</h2>
                        <p className="text-gray-500 text-lg mb-8">
                            This certificate ID could not be verified. Please check the link and try again.
                        </p>
                        <Link
                            href="/"
                            className="inline-block px-8 py-3.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold rounded-2xl hover:opacity-90 transition-all"
                        >
                            Go to EduBridge
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
