from django.contrib import admin
from .models import UserInteraction, CourseRating


@admin.register(UserInteraction)
class UserInteractionAdmin(admin.ModelAdmin):
    list_display = ['user', 'course', 'interaction_type', 'weight', 'created_at']
    list_filter = ['interaction_type', 'created_at']
    search_fields = ['user__username', 'course__title']


@admin.register(CourseRating)
class CourseRatingAdmin(admin.ModelAdmin):
    list_display = ['user', 'course', 'rating', 'created_at']
    list_filter = ['rating']
    search_fields = ['user__username', 'course__title']
