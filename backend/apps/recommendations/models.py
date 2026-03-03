from django.db import models
from django.conf import settings
from apps.courses.models import Course


class UserInteraction(models.Model):
    """Track user interactions with courses for recommendation engine."""
    INTERACTION_TYPES = [
        ('view', 'Viewed Course'),
        ('enroll', 'Enrolled'),
        ('complete_lesson', 'Completed Lesson'),
        ('complete_course', 'Completed Course'),
        ('quiz_pass', 'Passed Quiz'),
        ('quiz_fail', 'Failed Quiz'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='interactions'
    )
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='interactions')
    interaction_type = models.CharField(max_length=20, choices=INTERACTION_TYPES)
    weight = models.FloatField(default=1.0, help_text='Interaction importance weight')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'user_interactions'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'course']),
            models.Index(fields=['interaction_type']),
        ]

    def __str__(self):
        return f"{self.user.username} — {self.interaction_type} — {self.course.title[:30]}"

    @staticmethod
    def log_interaction(user, course, interaction_type):
        """Log a user interaction with appropriate weight."""
        weights = {
            'view': 1.0,
            'enroll': 3.0,
            'complete_lesson': 2.0,
            'complete_course': 5.0,
            'quiz_pass': 4.0,
            'quiz_fail': 1.5,
        }
        return UserInteraction.objects.create(
            user=user,
            course=course,
            interaction_type=interaction_type,
            weight=weights.get(interaction_type, 1.0),
        )


class CourseRating(models.Model):
    """Explicit course rating by student."""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='ratings'
    )
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='ratings')
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'course_ratings'
        unique_together = ['user', 'course']

    def __str__(self):
        return f"{self.user.username} rated {self.course.title[:30]}: {self.rating}/5"
