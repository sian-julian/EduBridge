from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone

from .models import Quiz, Question, Choice, QuizAttempt, AnswerResponse
from .serializers import (
    QuizListSerializer,
    QuizDetailSerializer,
    QuizStudentSerializer,
    QuizAttemptSerializer,
    QuizAttemptListSerializer,
    AnswerSubmissionSerializer,
    QuestionSerializer,
    ChoiceSerializer,
)
from apps.accounts.permissions import IsFaculty
from apps.courses.models import Course


# =====================================================
#  QUIZ — PUBLIC (by course)
# =====================================================
class CourseQuizListView(generics.ListAPIView):
    """List published quizzes for a course."""
    serializer_class = QuizListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        course = get_object_or_404(Course, slug=self.kwargs['course_slug'])
        return Quiz.objects.filter(course=course, is_published=True)


# =====================================================
#  QUIZ — INSTRUCTOR CRUD
# =====================================================
class InstructorQuizListView(generics.ListCreateAPIView):
    """Instructor: list/create quizzes for their course."""
    permission_classes = [permissions.IsAuthenticated, IsFaculty]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return QuizDetailSerializer
        return QuizListSerializer

    def get_queryset(self):
        course = get_object_or_404(
            Course, slug=self.kwargs['course_slug'], instructor=self.request.user
        )
        return Quiz.objects.filter(course=course)

    def perform_create(self, serializer):
        course = get_object_or_404(
            Course, slug=self.kwargs['course_slug'], instructor=self.request.user
        )
        serializer.save(course=course)


class InstructorQuizDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Instructor: update/delete a quiz."""
    serializer_class = QuizDetailSerializer
    permission_classes = [permissions.IsAuthenticated, IsFaculty]

    def get_queryset(self):
        course = get_object_or_404(
            Course, slug=self.kwargs['course_slug'], instructor=self.request.user
        )
        return Quiz.objects.filter(course=course)


# =====================================================
#  QUESTION + CHOICE — INSTRUCTOR
# =====================================================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def add_question(request, course_slug, quiz_id):
    """Instructor: add a question with choices to a quiz."""
    course = get_object_or_404(Course, slug=course_slug, instructor=request.user)
    quiz = get_object_or_404(Quiz, pk=quiz_id, course=course)

    text = request.data.get('text', '')
    explanation = request.data.get('explanation', '')
    points = request.data.get('points', 1)
    order = request.data.get('order', quiz.total_questions + 1)
    choices_data = request.data.get('choices', [])

    if not text:
        return Response({'error': 'Question text is required.'}, status=status.HTTP_400_BAD_REQUEST)
    if len(choices_data) < 2:
        return Response({'error': 'At least 2 choices are required.'}, status=status.HTTP_400_BAD_REQUEST)

    has_correct = any(c.get('is_correct', False) for c in choices_data)
    if not has_correct:
        return Response({'error': 'At least one choice must be correct.'}, status=status.HTTP_400_BAD_REQUEST)

    question = Question.objects.create(quiz=quiz, text=text, explanation=explanation, points=points, order=order)
    for i, choice_data in enumerate(choices_data):
        Choice.objects.create(
            question=question,
            text=choice_data.get('text', ''),
            is_correct=choice_data.get('is_correct', False),
            order=i + 1,
        )

    return Response(QuestionSerializer(question).data, status=status.HTTP_201_CREATED)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_question(request, course_slug, quiz_id, question_id):
    """Instructor: delete a question from a quiz."""
    course = get_object_or_404(Course, slug=course_slug, instructor=request.user)
    quiz = get_object_or_404(Quiz, pk=quiz_id, course=course)
    question = get_object_or_404(Question, pk=question_id, quiz=quiz)
    question.delete()
    return Response({'message': 'Question deleted.'}, status=status.HTTP_200_OK)


# =====================================================
#  QUIZ ATTEMPT — STUDENT
# =====================================================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def start_quiz_attempt(request, course_slug, quiz_id):
    """Student: start a new quiz attempt."""
    quiz = get_object_or_404(Quiz, pk=quiz_id, course__slug=course_slug, is_published=True)

    if request.user.role != 'student':
        return Response({'error': 'Only students can take quizzes.'}, status=status.HTTP_403_FORBIDDEN)

    # Check max attempts
    completed_attempts = QuizAttempt.objects.filter(
        student=request.user, quiz=quiz, is_completed=True
    ).count()
    if quiz.max_attempts > 0 and completed_attempts >= quiz.max_attempts:
        return Response(
            {'error': f'Maximum attempts ({quiz.max_attempts}) reached.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Check for in-progress attempt
    active_attempt = QuizAttempt.objects.filter(
        student=request.user, quiz=quiz, is_completed=False
    ).first()
    if active_attempt:
        # Return existing active attempt
        return Response({
            'attempt_id': active_attempt.id,
            'quiz': QuizStudentSerializer(quiz).data,
            'started_at': active_attempt.started_at,
            'message': 'Resuming existing attempt.',
        })

    attempt = QuizAttempt.objects.create(student=request.user, quiz=quiz)

    return Response({
        'attempt_id': attempt.id,
        'quiz': QuizStudentSerializer(quiz).data,
        'started_at': attempt.started_at,
        'message': 'Quiz started!',
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_quiz_attempt(request, course_slug, quiz_id, attempt_id):
    """Student: submit answers for a quiz attempt. Auto-evaluates."""
    attempt = get_object_or_404(
        QuizAttempt, pk=attempt_id, student=request.user, quiz_id=quiz_id,
    )

    if attempt.is_completed:
        return Response({'error': 'This attempt is already completed.'}, status=status.HTTP_400_BAD_REQUEST)

    answers = request.data.get('answers', [])
    serializer = AnswerSubmissionSerializer(data=answers, many=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # ========== AUTO EVALUATION ==========
    quiz = attempt.quiz
    total_points = 0
    earned_points = 0

    for answer_data in serializer.validated_data:
        question_id = answer_data['question_id']
        choice_id = answer_data.get('choice_id')

        try:
            question = Question.objects.get(pk=question_id, quiz=quiz)
        except Question.DoesNotExist:
            continue

        total_points += question.points
        is_correct = False
        selected_choice = None

        if choice_id:
            try:
                selected_choice = Choice.objects.get(pk=choice_id, question=question)
                is_correct = selected_choice.is_correct
                if is_correct:
                    earned_points += question.points
            except Choice.DoesNotExist:
                pass

        AnswerResponse.objects.update_or_create(
            attempt=attempt, question=question,
            defaults={'selected_choice': selected_choice, 'is_correct': is_correct},
        )

    # Calculate score percentage
    score = (earned_points / total_points * 100) if total_points > 0 else 0
    passed = score >= quiz.passing_score

    # Update attempt
    attempt.score = round(score, 2)
    attempt.total_points = total_points
    attempt.earned_points = earned_points
    attempt.passed = passed
    attempt.is_completed = True
    attempt.completed_at = timezone.now()
    attempt.save()

    return Response(QuizAttemptSerializer(attempt).data)


# =====================================================
#  RESULTS
# =====================================================
class MyQuizAttemptsView(generics.ListAPIView):
    """Student: list all quiz attempts."""
    serializer_class = QuizAttemptListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return QuizAttempt.objects.filter(
            student=self.request.user, is_completed=True
        ).select_related('quiz')


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_attempt_result(request, attempt_id):
    """Get detailed result for a specific attempt."""
    attempt = get_object_or_404(
        QuizAttempt, pk=attempt_id, student=request.user, is_completed=True
    )
    return Response(QuizAttemptSerializer(attempt).data)
