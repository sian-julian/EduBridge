from django.urls import path
from . import views

urlpatterns = [
    # Analytics
    path('overview/', views.platform_overview, name='admin-overview'),
    path('enrollment-trends/', views.enrollment_trends, name='enrollment-trends'),
    path('user-growth/', views.user_growth, name='user-growth'),

    # User Management
    path('users/', views.list_users, name='admin-users'),
    path('users/<int:user_id>/', views.update_user, name='admin-update-user'),

    # Course Management
    path('courses/', views.list_courses_admin, name='admin-courses'),
    path('courses/<int:course_id>/', views.manage_course, name='admin-manage-course'),

    # System Logs
    path('logs/', views.get_system_logs, name='admin-logs'),
]
