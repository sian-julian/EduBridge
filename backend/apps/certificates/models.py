import uuid
from django.db import models
from django.conf import settings
from apps.courses.models import Course, Enrollment, LessonProgress
from apps.quizzes.models import QuizAttempt


class Certificate(models.Model):
    """Completion certificate for a course."""
    certificate_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='certificates'
    )
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='certificates')
    issued_at = models.DateTimeField(auto_now_add=True)
    student_name = models.CharField(max_length=255, help_text='Name printed on certificate')
    course_title = models.CharField(max_length=255, help_text='Course title at time of issue')
    instructor_name = models.CharField(max_length=255, blank=True)
    pdf_file = models.FileField(upload_to='certificates/', null=True, blank=True)

    class Meta:
        db_table = 'certificates'
        unique_together = ['student', 'course']
        ordering = ['-issued_at']

    def __str__(self):
        return f"Certificate {self.certificate_id} — {self.student_name} — {self.course_title}"

    @staticmethod
    def check_eligibility(student, course):
        """Check whether a student is eligible for a certificate.
        Requirements:
        1. Must be enrolled in the course
        2. All lessons must be completed
        3. Must have passed at least one attempt on every published quiz
        """
        # 1. Check enrollment
        enrollment = Enrollment.objects.filter(student=student, course=course).first()
        if not enrollment:
            return False, 'Not enrolled in this course.'

        # 2. Check all lessons completed
        total_lessons = course.lessons.count()
        if total_lessons == 0:
            return False, 'This course has no lessons yet.'

        completed_lessons = LessonProgress.objects.filter(
            enrollment=enrollment, completed=True
        ).count()

        if completed_lessons < total_lessons:
            return False, f'Complete all lessons first ({completed_lessons}/{total_lessons} done).'

        # 3. Check quizzes — must pass at least one attempt per published quiz
        published_quizzes = course.quizzes.filter(is_published=True)
        for quiz in published_quizzes:
            passed_attempt = QuizAttempt.objects.filter(
                student=student, quiz=quiz, is_completed=True, passed=True
            ).exists()
            if not passed_attempt:
                return False, f'Pass the quiz: "{quiz.title}" to earn your certificate.'

        return True, 'Eligible for certificate!'
