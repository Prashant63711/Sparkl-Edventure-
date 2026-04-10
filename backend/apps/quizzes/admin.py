from django.contrib import admin
from .models import Quiz, QuizQuestionMapping, QuizAttempt, AttemptAnswer


class QuizQuestionMappingInline(admin.TabularInline):
    model = QuizQuestionMapping
    extra = 1
    fields = ['question', 'order', 'marks']


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'no_of_questions', 'total_score', 'duration_minutes', 'is_published', 'created_by', 'created_at']
    list_filter = ['is_published']
    search_fields = ['title']
    readonly_fields = ['no_of_questions', 'total_score', 'created_at', 'updated_at']
    inlines = [QuizQuestionMappingInline]


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ['id', 'student', 'quiz', 'status', 'score', 'started_at', 'submitted_at']
    list_filter = ['status']
    search_fields = ['student__username', 'quiz__title']
    readonly_fields = ['started_at']


@admin.register(AttemptAnswer)
class AttemptAnswerAdmin(admin.ModelAdmin):
    list_display = ['id', 'attempt', 'question', 'selected_option', 'is_correct', 'marks_awarded']
    list_filter = ['is_correct']
