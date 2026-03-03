from django.urls import path
from . import views

urlpatterns = [
    path('recommended/', views.get_recommended_courses, name='recommended-courses'),
    path('trending/', views.trending_courses, name='trending-courses'),
    path('log/', views.log_interaction, name='log-interaction'),
    path('rate/<slug:course_slug>/', views.rate_course, name='rate-course'),
    path('retrain/', views.retrain_model, name='retrain-model'),
]
