from django.urls import path
from . import views

urlpatterns = [
    # Threads
    path('course/<slug:course_slug>/', views.CourseThreadListView.as_view(), name='course-threads'),
    path('course/<slug:course_slug>/<int:pk>/', views.ThreadDetailView.as_view(), name='thread-detail'),

    # Posts (replies)
    path('course/<slug:course_slug>/<int:thread_id>/posts/', views.create_post, name='create-post'),
    path('course/<slug:course_slug>/<int:thread_id>/posts/<int:post_id>/', views.update_delete_post, name='update-delete-post'),

    # Likes
    path('course/<slug:course_slug>/like/', views.toggle_like, name='toggle-like'),

    # Moderation
    path('course/<slug:course_slug>/<int:thread_id>/moderate/', views.moderate_thread, name='moderate-thread'),
]
