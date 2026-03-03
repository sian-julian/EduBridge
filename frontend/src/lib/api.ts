import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor — attach access token
api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const tokens = localStorage.getItem('tokens');
            if (tokens) {
                const { access } = JSON.parse(tokens);
                if (access) {
                    config.headers.Authorization = `Bearer ${access}`;
                }
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor — handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const tokens = localStorage.getItem('tokens');
                if (tokens) {
                    const { refresh } = JSON.parse(tokens);
                    const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
                        refresh,
                    });
                    const newTokens = {
                        access: response.data.access,
                        refresh: response.data.refresh || refresh,
                    };
                    localStorage.setItem('tokens', JSON.stringify(newTokens));
                    originalRequest.headers.Authorization = `Bearer ${newTokens.access}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                localStorage.removeItem('tokens');
                localStorage.removeItem('user');
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;

// Auth API functions
export const authAPI = {
    register: (data: {
        username: string;
        email: string;
        password: string;
        password2: string;
        first_name: string;
        last_name: string;
        role: string;
    }) => api.post('/auth/register/', data),

    login: (data: { username: string; password: string }) =>
        api.post('/auth/login/', data),

    getProfile: () => api.get('/auth/profile/'),

    updateProfile: (data: Record<string, unknown>) =>
        api.put('/auth/profile/', data),

    refreshToken: (refresh: string) =>
        api.post('/auth/token/refresh/', { refresh }),

    logout: (refresh: string) =>
        api.post('/auth/logout/', { refresh }),
};

// Course API functions
export const courseAPI = {
    // Public
    list: (params?: { category?: string; level?: string; search?: string; featured?: string }) =>
        api.get('/courses/', { params }),
    detail: (slug: string) => api.get(`/courses/${slug}/`),
    categories: () => api.get('/courses/categories/'),

    // Instructor
    instructorCourses: () => api.get('/courses/instructor/courses/'),
    createCourse: (data: Record<string, unknown>) => api.post('/courses/instructor/courses/', data),
    updateCourse: (slug: string, data: Record<string, unknown>) =>
        api.put(`/courses/instructor/courses/${slug}/`, data),
    deleteCourse: (slug: string) => api.delete(`/courses/instructor/courses/${slug}/`),

    // Lessons (instructor)
    getLessons: (courseSlug: string) => api.get(`/courses/instructor/courses/${courseSlug}/lessons/`),
    createLesson: (courseSlug: string, data: Record<string, unknown>) =>
        api.post(`/courses/instructor/courses/${courseSlug}/lessons/`, data),
    updateLesson: (courseSlug: string, lessonId: number, data: Record<string, unknown>) =>
        api.put(`/courses/instructor/courses/${courseSlug}/lessons/${lessonId}/`, data),
    deleteLesson: (courseSlug: string, lessonId: number) =>
        api.delete(`/courses/instructor/courses/${courseSlug}/lessons/${lessonId}/`),
};

// Enrollment API functions
export const enrollmentAPI = {
    enroll: (slug: string) => api.post(`/courses/${slug}/enroll/`),
    unenroll: (slug: string) => api.delete(`/courses/${slug}/unenroll/`),
    myEnrollments: () => api.get('/courses/my/enrollments/'),
    courseProgress: (slug: string) => api.get(`/courses/${slug}/progress/`),
    markLessonComplete: (slug: string, lessonId: number) =>
        api.post(`/courses/${slug}/lessons/${lessonId}/complete/`),
};

// Quiz API functions
export const quizAPI = {
    // Public
    courseQuizzes: (courseSlug: string) => api.get(`/quizzes/course/${courseSlug}/`),

    // Student
    startAttempt: (courseSlug: string, quizId: number) =>
        api.post(`/quizzes/attempt/${courseSlug}/${quizId}/start/`),
    submitAttempt: (courseSlug: string, quizId: number, attemptId: number, answers: { question_id: number; choice_id: number | null }[]) =>
        api.post(`/quizzes/attempt/${courseSlug}/${quizId}/${attemptId}/submit/`, { answers }),
    myAttempts: () => api.get('/quizzes/my-attempts/'),
    attemptResult: (attemptId: number) => api.get(`/quizzes/result/${attemptId}/`),

    // Instructor
    instructorQuizzes: (courseSlug: string) => api.get(`/quizzes/instructor/${courseSlug}/`),
    createQuiz: (courseSlug: string, data: Record<string, unknown>) =>
        api.post(`/quizzes/instructor/${courseSlug}/`, data),
    updateQuiz: (courseSlug: string, quizId: number, data: Record<string, unknown>) =>
        api.put(`/quizzes/instructor/${courseSlug}/${quizId}/`, data),
    deleteQuiz: (courseSlug: string, quizId: number) =>
        api.delete(`/quizzes/instructor/${courseSlug}/${quizId}/`),
    addQuestion: (courseSlug: string, quizId: number, data: Record<string, unknown>) =>
        api.post(`/quizzes/instructor/${courseSlug}/${quizId}/questions/`, data),
    deleteQuestion: (courseSlug: string, quizId: number, questionId: number) =>
        api.delete(`/quizzes/instructor/${courseSlug}/${quizId}/questions/${questionId}/`),
};

// Certificate API functions
export const certificateAPI = {
    checkEligibility: (courseSlug: string) => api.get(`/certificates/check/${courseSlug}/`),
    generate: (courseSlug: string) => api.post(`/certificates/generate/${courseSlug}/`),
    download: (certificateId: string) =>
        api.get(`/certificates/download/${certificateId}/`, { responseType: 'blob' }),
    verify: (certificateId: string) => api.get(`/certificates/verify/${certificateId}/`),
    myCertificates: () => api.get('/certificates/my/'),
};

// Discussion API functions
export const discussionAPI = {
    // Threads
    threads: (courseSlug: string, search?: string) =>
        api.get(`/discussions/course/${courseSlug}/${search ? `?search=${search}` : ''}`),
    threadDetail: (courseSlug: string, threadId: number) =>
        api.get(`/discussions/course/${courseSlug}/${threadId}/`),
    createThread: (courseSlug: string, data: { title: string; content: string }) =>
        api.post(`/discussions/course/${courseSlug}/`, data),
    updateThread: (courseSlug: string, threadId: number, data: { title?: string; content?: string }) =>
        api.put(`/discussions/course/${courseSlug}/${threadId}/`, data),
    deleteThread: (courseSlug: string, threadId: number) =>
        api.delete(`/discussions/course/${courseSlug}/${threadId}/`),

    // Posts
    createPost: (courseSlug: string, threadId: number, data: { content: string; parent?: number }) =>
        api.post(`/discussions/course/${courseSlug}/${threadId}/posts/`, data),
    updatePost: (courseSlug: string, threadId: number, postId: number, data: { content: string }) =>
        api.put(`/discussions/course/${courseSlug}/${threadId}/posts/${postId}/`, data),
    deletePost: (courseSlug: string, threadId: number, postId: number) =>
        api.delete(`/discussions/course/${courseSlug}/${threadId}/posts/${postId}/`),

    // Likes
    toggleLike: (courseSlug: string, data: { content_type: string; object_id: number }) =>
        api.post(`/discussions/course/${courseSlug}/like/`, data),

    // Moderation
    moderate: (courseSlug: string, threadId: number, action: string) =>
        api.post(`/discussions/course/${courseSlug}/${threadId}/moderate/`, { action }),
};

// Recommendation API functions
export const recommendationAPI = {
    recommended: (limit?: number) =>
        api.get(`/recommendations/recommended/${limit ? `?limit=${limit}` : ''}`),
    trending: () => api.get('/recommendations/trending/'),
    logInteraction: (courseId: number, interactionType: string) =>
        api.post('/recommendations/log/', { course_id: courseId, interaction_type: interactionType }),
    rateCourse: (courseSlug: string, rating?: number) =>
        rating
            ? api.post(`/recommendations/rate/${courseSlug}/`, { rating })
            : api.get(`/recommendations/rate/${courseSlug}/`),
    retrain: () => api.post('/recommendations/retrain/'),
};

// Admin Dashboard API functions
export const adminAPI = {
    // Analytics
    overview: () => api.get('/admin-dashboard/overview/'),
    enrollmentTrends: () => api.get('/admin-dashboard/enrollment-trends/'),
    userGrowth: () => api.get('/admin-dashboard/user-growth/'),

    // User Management
    listUsers: (params?: string) => api.get(`/admin-dashboard/users/${params ? `?${params}` : ''}`),
    updateUser: (userId: number, data: { role?: string; is_active?: boolean }) =>
        api.post(`/admin-dashboard/users/${userId}/`, data),

    // Course Management
    listCourses: (params?: string) => api.get(`/admin-dashboard/courses/${params ? `?${params}` : ''}`),
    manageCourse: (courseId: number, action: string) =>
        api.post(`/admin-dashboard/courses/${courseId}/`, { action }),

    // System Logs
    logs: (params?: string) => api.get(`/admin-dashboard/logs/${params ? `?${params}` : ''}`),
};
