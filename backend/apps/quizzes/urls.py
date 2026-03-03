from django.urls import path
from . import views

urlpatterns = [
    # Public: quizzes for a course
    path('course/<slug:course_slug>/', views.CourseQuizListView.as_view(), name='course-quizzes'),

    # Instructor: quiz CRUD
    path('instructor/<slug:course_slug>/', views.InstructorQuizListView.as_view(), name='instructor-quiz-list'),
    path('instructor/<slug:course_slug>/<int:pk>/', views.InstructorQuizDetailView.as_view(), name='instructor-quiz-detail'),

    # Instructor: questions
    path('instructor/<slug:course_slug>/<int:quiz_id>/questions/', views.add_question, name='add-question'),
    path('instructor/<slug:course_slug>/<int:quiz_id>/questions/<int:question_id>/', views.delete_question, name='delete-question'),

    # Student: quiz attempts
    path('attempt/<slug:course_slug>/<int:quiz_id>/start/', views.start_quiz_attempt, name='start-quiz'),
    path('attempt/<slug:course_slug>/<int:quiz_id>/<int:attempt_id>/submit/', views.submit_quiz_attempt, name='submit-quiz'),

    # Results
    path('my-attempts/', views.MyQuizAttemptsView.as_view(), name='my-attempts'),
    path('result/<int:attempt_id>/', views.get_attempt_result, name='attempt-result'),
]
