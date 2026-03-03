from rest_framework import serializers
from .models import UserInteraction, CourseRating


class UserInteractionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserInteraction
        fields = ['id', 'user', 'course', 'interaction_type', 'weight', 'created_at']
        read_only_fields = ['user', 'weight', 'created_at']


class CourseRatingSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseRating
        fields = ['id', 'user', 'course', 'rating', 'created_at']
        read_only_fields = ['user', 'created_at']
