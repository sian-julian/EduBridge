from django.urls import path
from . import views

urlpatterns = [
    # Categories
    path('categories/', views.CategoryListView.as_view(), name='category-list'),

    # Public courses
    path('', views.CourseListView.as_view(), name='course-list'),
    path('<slug:slug>/', views.CourseDetailView.as_view(), name='course-detail'),

    # Enrollment
    path('<slug:slug>/enroll/', views.enroll_in_course, name='enroll'),
    path('<slug:slug>/unenroll/', views.unenroll_from_course, name='unenroll'),
    path('my/enrollments/', views.MyEnrollmentsView.as_view(), name='my-enrollments'),

    # Progress
    path('<slug:slug>/progress/', views.course_progress, name='course-progress'),
    path('<slug:slug>/lessons/<int:lesson_id>/complete/', views.mark_lesson_complete, name='lesson-complete'),

    # Instructor course management
    path('instructor/courses/', views.InstructorCourseListView.as_view(), name='instructor-courses'),
    path('instructor/courses/<slug:slug>/', views.InstructorCourseDetailView.as_view(), name='instructor-course-detail'),

    # Instructor lesson management
    path('instructor/courses/<slug:course_slug>/lessons/', views.LessonCreateView.as_view(), name='instructor-lessons'),
    path('instructor/courses/<slug:course_slug>/lessons/<int:pk>/', views.LessonDetailView.as_view(), name='instructor-lesson-detail'),
]
