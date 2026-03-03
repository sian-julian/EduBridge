'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import RecommendedCourses from '@/components/RecommendedCourses';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-white via-purple-50/60 to-indigo-50/40" />
        {/* Decorative orbs */}
        <div className="orb w-[500px] h-[500px] bg-[#a435f0]/[0.06] top-0 left-1/4" />
        <div className="orb w-[400px] h-[400px] bg-[#5624d0]/[0.06] bottom-0 right-1/4" />
        <div className="orb w-[300px] h-[300px] bg-[#c77dff]/[0.04] top-1/3 right-1/3 animate-float" />

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-28 lg:py-40">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="animate-fade-up inline-flex items-center gap-2.5 px-5 py-2 bg-purple-50/80 backdrop-blur-sm rounded-full text-[#a435f0] text-sm font-semibold mb-10 border border-purple-100/50">
              <span className="w-2.5 h-2.5 rounded-full bg-[#a435f0] animate-bounce-subtle" />
              Trusted by 10,000+ learners worldwide
            </div>

            {/* Main heading */}
            <h1 className="animate-fade-up delay-100 text-[3.5rem] sm:text-[4rem] lg:text-[5.5rem] font-black text-gray-900 mb-8 leading-[1.05] tracking-[-0.03em]">
              Learn without{' '}
              <span className="gradient-text">
                limits
              </span>
            </h1>

            {/* Subtext */}
            <p className="animate-fade-up delay-200 text-xl lg:text-2xl text-gray-500 max-w-2xl mx-auto mb-14 leading-relaxed font-normal">
              Access world-class courses, track your progress, earn verified certificates, and get AI-powered recommendations — all in one platform.
            </p>

            {/* CTA Buttons */}
            <div className="animate-fade-up delay-300 flex flex-col sm:flex-row items-center justify-center gap-5">
              <Link
                href={isAuthenticated ? '/dashboard' : '/register'}
                className="px-10 py-4.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white rounded-2xl font-bold text-lg hover:opacity-90 transition-all duration-300 shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.03] btn-glow"
              >
                Get Started — It&apos;s Free
              </Link>
              <Link
                href="/courses"
                className="px-10 py-4.5 border-2 border-gray-200 text-gray-700 rounded-2xl font-bold text-lg hover:border-[#a435f0] hover:text-[#a435f0] transition-all duration-300 hover:shadow-lg"
              >
                Browse Courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section className="py-28 lg:py-36 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
          {/* Section Header */}
          <div className="text-center mb-20">
            <p className="text-[#a435f0] font-bold text-sm uppercase tracking-[0.15em] mb-4">
              Why EduBridge
            </p>
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-6 tracking-[-0.02em]">
              Everything you need to{' '}
              <span className="gradient-text">succeed</span>
            </h2>
            <p className="text-gray-500 text-xl max-w-2xl mx-auto leading-relaxed">
              Our platform provides all the tools for a complete, engaging learning experience.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: '📚',
                title: 'Rich Course Content',
                desc: 'Access structured lessons with videos, readings, and hands-on exercises designed by experts.',
                color: 'from-purple-500 to-indigo-600',
                bg: 'bg-purple-50',
              },
              {
                icon: '🏆',
                title: 'Verified Certificates',
                desc: 'Earn certificates with unique verification endpoints that employers can validate instantly.',
                color: 'from-emerald-500 to-teal-600',
                bg: 'bg-emerald-50',
              },
              {
                icon: '📊',
                title: 'Progress Tracking',
                desc: 'Visual dashboards to monitor your learning journey with detailed analytics in real-time.',
                color: 'from-blue-500 to-cyan-600',
                bg: 'bg-blue-50',
              },
              {
                icon: '✨',
                title: 'AI Recommendations',
                desc: 'Get personalized course suggestions powered by machine learning tailored to your goals.',
                color: 'from-amber-500 to-orange-600',
                bg: 'bg-amber-50',
              },
              {
                icon: '💬',
                title: 'Discussion Forums',
                desc: 'Engage with peers and instructors in course-based discussions that deepen understanding.',
                color: 'from-pink-500 to-rose-600',
                bg: 'bg-pink-50',
              },
              {
                icon: '🧠',
                title: 'Interactive Quizzes',
                desc: 'Test your knowledge with dynamic quizzes and get instant feedback on your performance.',
                color: 'from-violet-500 to-purple-600',
                bg: 'bg-violet-50',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className={`animate-card-entry delay-${(i + 1) * 100} p-8 rounded-3xl border border-gray-100 hover:border-purple-100 transition-all duration-400 group bg-white hover-lift`}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-500 text-[16px] leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="py-20 bg-gradient-to-r from-gray-50 to-purple-50/30">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: '10K+', label: 'Active Learners', icon: '👨‍🎓' },
              { value: '500+', label: 'Expert Courses', icon: '📖' },
              { value: '98%', label: 'Satisfaction Rate', icon: '⭐' },
              { value: '5K+', label: 'Certificates Issued', icon: '🎓' },
            ].map((stat, i) => (
              <div key={i} className="text-center p-6">
                <div className="text-4xl mb-3">{stat.icon}</div>
                <p className="text-4xl lg:text-5xl font-black text-gray-900 mb-2 tracking-tight">{stat.value}</p>
                <p className="text-gray-500 text-base font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== AI RECOMMENDATIONS ===== */}
      <RecommendedCourses />

      {/* ===== CTA SECTION ===== */}
      <section className="py-28 animated-gradient-bg relative overflow-hidden">
        <div className="orb w-[400px] h-[400px] bg-[#a435f0]/15 top-[-100px] left-1/4" />
        <div className="orb w-[500px] h-[500px] bg-[#5624d0]/15 bottom-[-150px] right-1/4" />

        <div className="relative max-w-4xl mx-auto text-center px-6">
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-6 tracking-[-0.02em] leading-tight">
            Ready to start your<br />learning journey?
          </h2>
          <p className="text-gray-400 text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
            Join EduBridge today and unlock your potential with expert-led courses and AI-powered learning paths.
          </p>
          <Link
            href={isAuthenticated ? '/dashboard' : '/register'}
            className="inline-flex px-12 py-5 bg-white text-[#a435f0] rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all duration-300 shadow-2xl hover:shadow-3xl hover:scale-[1.03]"
          >
            Get Started for Free →
          </Link>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-white border-t border-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center shadow-lg shadow-purple-500/20">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
                </svg>
              </div>
              <span className="text-xl font-extrabold text-gray-900">EduBridge</span>
            </div>
            <p className="text-gray-400 text-base">
              © 2026 EduBridge. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
