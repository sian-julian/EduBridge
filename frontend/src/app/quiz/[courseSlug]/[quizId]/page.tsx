'use client';

import React, { useState, useEffect, useCallback, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { quizAPI } from '@/lib/api';

interface Choice {
    id: number;
    text: string;
    order: number;
}

interface Question {
    id: number;
    text: string;
    points: number;
    order: number;
    choices: Choice[];
}

interface QuizData {
    id: number;
    title: string;
    description: string;
    time_limit_minutes: number;
    passing_score: number;
    total_questions: number;
    total_points: number;
    questions: Question[];
}

interface AttemptResult {
    id: number;
    quiz_title: string;
    score: number;
    total_points: number;
    earned_points: number;
    passed: boolean;
    responses: {
        id: number;
        question_text: string;
        question_order: number;
        question_explanation: string;
        question_points: number;
        selected_choice_text: string;
        correct_choice_text: string;
        is_correct: boolean;
    }[];
}

const SECONDS_PER_QUESTION = 60; // 1 minute per question

export default function QuizTakePage({ params }: { params: Promise<{ courseSlug: string; quizId: string }> }) {
    const { courseSlug, quizId } = use(params);
    const [quiz, setQuiz] = useState<QuizData | null>(null);
    const [attemptId, setAttemptId] = useState<number | null>(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number | null>>({});
    const [questionTimeLeft, setQuestionTimeLeft] = useState(SECONDS_PER_QUESTION);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<AttemptResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showTimeUpFlash, setShowTimeUpFlash] = useState(false);
    const router = useRouter();
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Start the quiz attempt
    useEffect(() => {
        const startQuiz = async () => {
            try {
                const res = await quizAPI.startAttempt(courseSlug, Number(quizId));
                setQuiz(res.data.quiz);
                setAttemptId(res.data.attempt_id);
            } catch (err: unknown) {
                const apiErr = err as { response?: { data?: { error?: string } } };
                setError(apiErr.response?.data?.error || 'Failed to start quiz.');
            } finally {
                setLoading(false);
            }
        };
        startQuiz();
    }, [courseSlug, quizId]);

    // Submit handler
    const handleSubmit = useCallback(async () => {
        if (!quiz || !attemptId || submitting) return;
        setSubmitting(true);
        try {
            const answerPayload = quiz.questions.map((q) => ({
                question_id: q.id,
                choice_id: answers[q.id] ?? null,
            }));
            const res = await quizAPI.submitAttempt(courseSlug, Number(quizId), attemptId, answerPayload);
            setResult(res.data);
        } catch {
            setError('Failed to submit quiz.');
        } finally {
            setSubmitting(false);
        }
    }, [quiz, attemptId, submitting, answers, courseSlug, quizId]);

    // Auto-advance to next question or submit on final question
    const advanceQuestion = useCallback(() => {
        if (!quiz) return;
        if (currentQuestion < quiz.total_questions - 1) {
            setShowTimeUpFlash(true);
            setTimeout(() => setShowTimeUpFlash(false), 800);
            setCurrentQuestion((prev) => prev + 1);
            setQuestionTimeLeft(SECONDS_PER_QUESTION);
        } else {
            // Last question — auto-submit
            handleSubmit();
        }
    }, [quiz, currentQuestion, handleSubmit]);

    // Per-question timer
    useEffect(() => {
        if (!quiz || result) return;

        // Reset timer when question changes
        setQuestionTimeLeft(SECONDS_PER_QUESTION);

        timerRef.current = setInterval(() => {
            setQuestionTimeLeft((prev) => {
                if (prev <= 1) {
                    if (timerRef.current) clearInterval(timerRef.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [currentQuestion, quiz, result]);

    // When timer hits 0, auto-advance
    useEffect(() => {
        if (questionTimeLeft === 0 && quiz && !result) {
            advanceQuestion();
        }
    }, [questionTimeLeft, quiz, result, advanceQuestion]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const selectAnswer = (questionId: number, choiceId: number) => {
        setAnswers({ ...answers, [questionId]: choiceId });
    };

    const goToNextQuestion = () => {
        if (!quiz) return;
        if (currentQuestion < quiz.total_questions - 1) {
            setCurrentQuestion(currentQuestion + 1);
            setQuestionTimeLeft(SECONDS_PER_QUESTION);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const answeredCount = Object.keys(answers).length;
    const timerProgress = (questionTimeLeft / SECONDS_PER_QUESTION) * 100;

    // ===== LOADING STATE =====
    if (loading) {
        return (
            <ProtectedRoute allowedRoles={['student']}>
                <div className="min-h-screen bg-[#f7f9fa]">
                    <Navbar />
                    <div className="max-w-4xl mx-auto px-6 py-16 text-center">
                        <div className="w-12 h-12 border-4 border-purple-200 border-t-[#a435f0] rounded-full animate-spin mx-auto mb-6" />
                        <p className="text-gray-500 text-lg">Loading quiz...</p>
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    // ===== ERROR STATE =====
    if (error) {
        return (
            <ProtectedRoute allowedRoles={['student']}>
                <div className="min-h-screen bg-[#f7f9fa]">
                    <Navbar />
                    <div className="max-w-4xl mx-auto px-6 py-16 text-center">
                        <div className="text-6xl mb-6">⚠️</div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">Cannot Start Quiz</h2>
                        <p className="text-gray-500 text-lg mb-8">{error}</p>
                        <button
                            onClick={() => router.back()}
                            className="px-8 py-3.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold rounded-2xl hover:opacity-90"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    // ===== RESULT STATE =====
    if (result) {
        return (
            <ProtectedRoute allowedRoles={['student']}>
                <div className="min-h-screen bg-[#f7f9fa]">
                    <Navbar />
                    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12">
                        {/* Score Card */}
                        <div className={`text-center rounded-3xl p-12 mb-10 animate-fade-up ${result.passed
                                ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                                : 'bg-gradient-to-br from-red-500 to-rose-600'
                            }`}>
                            <div className="text-6xl mb-4">{result.passed ? '🎉' : '😔'}</div>
                            <h2 className="text-3xl font-black text-white mb-3">
                                {result.passed ? 'Congratulations! You Passed!' : 'Better Luck Next Time'}
                            </h2>
                            <p className="text-white/80 text-lg mb-8">{result.quiz_title}</p>

                            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-2xl px-8 py-4">
                                <span className="text-5xl font-black text-white">{Math.round(Number(result.score))}%</span>
                            </div>

                            <div className="flex justify-center gap-10 mt-8 text-white/90">
                                <div>
                                    <p className="text-2xl font-bold">{result.earned_points}/{result.total_points}</p>
                                    <p className="text-sm">Points Earned</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{result.responses.filter(r => r.is_correct).length}/{result.responses.length}</p>
                                    <p className="text-sm">Correct Answers</p>
                                </div>
                            </div>
                        </div>

                        {/* Answer Review */}
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 animate-fade-up delay-200">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">Answer Review</h3>
                            <div className="space-y-5">
                                {result.responses
                                    .sort((a, b) => a.question_order - b.question_order)
                                    .map((r, i) => (
                                        <div key={r.id} className={`p-6 rounded-2xl border-2 ${r.is_correct ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}`}>
                                            <div className="flex items-start gap-4">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${r.is_correct ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                                                    }`}>
                                                    {r.is_correct ? '✓' : '✗'}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-semibold text-gray-900 mb-3">
                                                        <span className="text-gray-400 mr-2">Q{i + 1}.</span>
                                                        {r.question_text}
                                                    </p>
                                                    <div className="space-y-2 text-sm">
                                                        <p className="text-gray-600">
                                                            <span className="font-medium">Your answer:</span>{' '}
                                                            <span className={r.is_correct ? 'text-green-700 font-semibold' : 'text-red-600 font-semibold'}>
                                                                {r.selected_choice_text}
                                                            </span>
                                                        </p>
                                                        {!r.is_correct && r.correct_choice_text && (
                                                            <p className="text-green-700">
                                                                <span className="font-medium">Correct answer:</span> {r.correct_choice_text}
                                                            </p>
                                                        )}
                                                        {r.question_explanation && (
                                                            <p className="mt-2 text-gray-500 italic bg-gray-50 p-3 rounded-xl">{r.question_explanation}</p>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="text-sm font-bold text-gray-400 shrink-0">
                                                    {r.is_correct ? r.question_points : 0}/{r.question_points} pts
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-center gap-4 mt-8">
                            <button
                                onClick={() => router.push(`/courses/${courseSlug}`)}
                                className="px-8 py-3.5 bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white font-bold rounded-2xl hover:opacity-90 shadow-lg shadow-purple-500/25"
                            >
                                Back to Course
                            </button>
                        </div>
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    // ===== QUIZ ACTIVE STATE =====
    if (!quiz) return null;
    const question = quiz.questions[currentQuestion];

    return (
        <ProtectedRoute allowedRoles={['student']}>
            <div className="min-h-screen bg-[#f7f9fa]">
                <Navbar />

                {/* Time-up flash overlay */}
                {showTimeUpFlash && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
                        <div className="bg-white rounded-3xl p-10 text-center shadow-2xl animate-fade-up">
                            <div className="text-5xl mb-3">⏰</div>
                            <p className="text-xl font-bold text-gray-900">Time&apos;s up!</p>
                            <p className="text-gray-500 text-sm mt-1">Moving to next question...</p>
                        </div>
                    </div>
                )}

                <div className="max-w-4xl mx-auto px-6 sm:px-8 py-10">
                    {/* Header Bar */}
                    <div className="bg-white rounded-3xl p-6 border border-gray-100 mb-8 animate-fade-up">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">{quiz.title}</h1>
                                <p className="text-sm text-gray-500 mt-1">
                                    Question {currentQuestion + 1} of {quiz.total_questions} &middot;
                                    <span className="ml-1 font-bold text-[#a435f0]">{answeredCount}</span>/{quiz.total_questions} answered
                                </p>
                            </div>

                            {/* Per-Question Timer */}
                            <div className="flex items-center gap-4">
                                <div className={`relative w-16 h-16 ${questionTimeLeft <= 10 ? 'animate-pulse' : ''}`}>
                                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                                        <circle cx="32" cy="32" r="28" fill="none" stroke="#f3f4f6" strokeWidth="4" />
                                        <circle
                                            cx="32" cy="32" r="28" fill="none"
                                            stroke={questionTimeLeft <= 10 ? '#ef4444' : '#a435f0'}
                                            strokeWidth="4"
                                            strokeDasharray={`${2 * Math.PI * 28}`}
                                            strokeDashoffset={`${2 * Math.PI * 28 * (1 - timerProgress / 100)}`}
                                            strokeLinecap="round"
                                            className="transition-all duration-1000"
                                        />
                                    </svg>
                                    <div className={`absolute inset-0 flex items-center justify-center font-mono font-bold text-base ${questionTimeLeft <= 10 ? 'text-red-600' : 'text-[#a435f0]'
                                        }`}>
                                        {formatTime(questionTimeLeft)}
                                    </div>
                                </div>
                                <div className="text-right hidden sm:block">
                                    <p className="text-xs font-bold text-gray-400 uppercase">Time Left</p>
                                    <p className="text-sm text-gray-500">1 min per question</p>
                                </div>
                            </div>
                        </div>

                        {/* Overall Progress Bar */}
                        <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-[#a435f0] to-[#5624d0] rounded-full transition-all duration-500"
                                style={{ width: `${((currentQuestion + 1) / quiz.total_questions) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* Question Card */}
                    <div key={currentQuestion} className="bg-white rounded-3xl p-8 lg:p-10 border border-gray-100 mb-8 animate-fade-up">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#a435f0] to-[#5624d0] flex items-center justify-center text-white font-bold text-sm">
                                {currentQuestion + 1}
                            </span>
                            <span className="text-sm text-gray-400 font-medium">{question.points} point{question.points > 1 ? 's' : ''}</span>
                        </div>

                        <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-8 leading-relaxed">
                            {question.text}
                        </h2>

                        {/* Choices */}
                        <div className="space-y-4">
                            {question.choices.map((choice, ci) => (
                                <button
                                    key={choice.id}
                                    onClick={() => selectAnswer(question.id, choice.id)}
                                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-300 group ${answers[question.id] === choice.id
                                            ? 'border-[#a435f0] bg-purple-50 shadow-lg shadow-purple-500/10'
                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0 transition-all text-sm font-bold ${answers[question.id] === choice.id
                                                ? 'border-[#a435f0] bg-[#a435f0] text-white'
                                                : 'border-gray-300 text-gray-400 group-hover:border-gray-400'
                                            }`}>
                                            {String.fromCharCode(65 + ci)}
                                        </div>
                                        <span className={`text-base font-medium ${answers[question.id] === choice.id ? 'text-[#a435f0]' : 'text-gray-700'
                                            }`}>
                                            {choice.text}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between animate-fade-up delay-100">
                        {/* Question Navigation Dots */}
                        <div className="flex items-center gap-1.5 flex-wrap max-w-md">
                            {quiz.questions.map((q, i) => (
                                <button
                                    key={q.id}
                                    onClick={() => {
                                        // Only allow going back to previous questions, not forward (except answered)
                                        if (i <= currentQuestion || answers[q.id] !== undefined) {
                                            setCurrentQuestion(i);
                                            if (timerRef.current) clearInterval(timerRef.current);
                                        }
                                    }}
                                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${i === currentQuestion
                                            ? 'bg-[#a435f0] text-white scale-110 shadow-md shadow-purple-500/30'
                                            : answers[q.id] !== undefined
                                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                : i < currentQuestion
                                                    ? 'bg-red-100 text-red-500'
                                                    : 'bg-gray-100 text-gray-400'
                                        }`}
                                    title={`Question ${i + 1}${answers[q.id] !== undefined ? ' (answered)' : ''}`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>

                        {currentQuestion < quiz.total_questions - 1 ? (
                            <button
                                onClick={goToNextQuestion}
                                className={`px-6 py-3 font-bold rounded-2xl transition-all shadow-lg flex items-center gap-2 ${answers[question.id] !== undefined
                                        ? 'bg-gradient-to-r from-[#a435f0] to-[#5624d0] text-white hover:opacity-90 shadow-purple-500/25'
                                        : 'bg-gray-200 text-gray-500 hover:bg-gray-300 shadow-none'
                                    }`}
                            >
                                Next →
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="px-8 py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-green-500/25 disabled:opacity-50 flex items-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    `Submit Quiz (${answeredCount}/${quiz.total_questions})`
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}
