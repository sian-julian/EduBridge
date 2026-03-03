from rest_framework import serializers
from .models import Quiz, Question, Choice, QuizAttempt, AnswerResponse


# ---------- CHOICE ----------
class ChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ['id', 'text', 'is_correct', 'order']


class ChoiceStudentSerializer(serializers.ModelSerializer):
    """Hides is_correct for students during quiz."""
    class Meta:
        model = Choice
        fields = ['id', 'text', 'order']


# ---------- QUESTION ----------
class QuestionSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'explanation', 'points', 'order', 'choices']


class QuestionStudentSerializer(serializers.ModelSerializer):
    """Hides explanation and correct answers for active quiz."""
    choices = ChoiceStudentSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'points', 'order', 'choices']


# ---------- QUIZ ----------
class QuizListSerializer(serializers.ModelSerializer):
    total_questions = serializers.IntegerField(read_only=True)
    total_points = serializers.IntegerField(read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True)
    best_score = serializers.SerializerMethodField()
    attempts_used = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = [
            'id', 'title', 'description', 'time_limit_minutes',
            'passing_score', 'max_attempts', 'is_published', 'order',
            'total_questions', 'total_points', 'course_title',
            'best_score', 'attempts_used', 'created_at',
        ]

    def get_best_score(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            best = QuizAttempt.objects.filter(
                student=request.user, quiz=obj, is_completed=True
            ).order_by('-score').first()
            return float(best.score) if best else None
        return None

    def get_attempts_used(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return QuizAttempt.objects.filter(
                student=request.user, quiz=obj, is_completed=True
            ).count()
        return 0


class QuizDetailSerializer(serializers.ModelSerializer):
    """Full quiz detail with questions — for instructors."""
    questions = QuestionSerializer(many=True, read_only=True)
    total_questions = serializers.IntegerField(read_only=True)
    total_points = serializers.IntegerField(read_only=True)

    class Meta:
        model = Quiz
        fields = [
            'id', 'title', 'description', 'course', 'time_limit_minutes',
            'passing_score', 'max_attempts', 'is_published', 'order',
            'total_questions', 'total_points', 'questions',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']


class QuizStudentSerializer(serializers.ModelSerializer):
    """Quiz with questions for active attempt — hides correct answers."""
    questions = QuestionStudentSerializer(many=True, read_only=True)
    total_questions = serializers.IntegerField(read_only=True)
    total_points = serializers.IntegerField(read_only=True)

    class Meta:
        model = Quiz
        fields = [
            'id', 'title', 'description', 'time_limit_minutes',
            'passing_score', 'total_questions', 'total_points', 'questions',
        ]


# ---------- QUIZ ATTEMPT ----------
class AnswerResponseSerializer(serializers.ModelSerializer):
    question_text = serializers.CharField(source='question.text', read_only=True)
    question_order = serializers.IntegerField(source='question.order', read_only=True)
    question_explanation = serializers.CharField(source='question.explanation', read_only=True)
    selected_choice_text = serializers.SerializerMethodField()
    correct_choice_text = serializers.SerializerMethodField()
    question_points = serializers.IntegerField(source='question.points', read_only=True)

    class Meta:
        model = AnswerResponse
        fields = [
            'id', 'question', 'question_text', 'question_order', 'question_explanation',
            'question_points', 'selected_choice', 'selected_choice_text',
            'correct_choice_text', 'is_correct',
        ]

    def get_selected_choice_text(self, obj):
        return obj.selected_choice.text if obj.selected_choice else 'Not answered'

    def get_correct_choice_text(self, obj):
        correct = obj.question.choices.filter(is_correct=True).first()
        return correct.text if correct else None


class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    responses = AnswerResponseSerializer(many=True, read_only=True)

    class Meta:
        model = QuizAttempt
        fields = [
            'id', 'quiz', 'quiz_title', 'started_at', 'completed_at',
            'score', 'total_points', 'earned_points', 'passed',
            'is_completed', 'responses',
        ]


class QuizAttemptListSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)

    class Meta:
        model = QuizAttempt
        fields = [
            'id', 'quiz', 'quiz_title', 'started_at', 'completed_at',
            'score', 'total_points', 'earned_points', 'passed', 'is_completed',
        ]


# ---------- SUBMISSION ----------
class AnswerSubmissionSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    choice_id = serializers.IntegerField(allow_null=True)
