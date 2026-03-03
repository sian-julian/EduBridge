from django.contrib import admin
from .models import Quiz, Question, Choice, QuizAttempt, AnswerResponse


class ChoiceInline(admin.TabularInline):
    model = Choice
    extra = 4
    fields = ['order', 'text', 'is_correct']


class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1
    fields = ['order', 'text', 'points']
    show_change_link = True


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'time_limit_minutes', 'passing_score', 'is_published']
    list_filter = ['is_published', 'course']
    inlines = [QuestionInline]


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['quiz', 'order', 'text', 'points']
    list_filter = ['quiz']
    inlines = [ChoiceInline]


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ['student', 'quiz', 'score', 'passed', 'is_completed', 'started_at']
    list_filter = ['passed', 'is_completed']
