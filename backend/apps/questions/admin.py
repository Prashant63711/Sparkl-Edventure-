from django.contrib import admin
from .models import Question


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['id', 'question_text_short', 'correct_option', 'default_marks', 'created_by', 'created_at']
    list_filter = ['correct_option']
    search_fields = ['question_text']
    readonly_fields = ['created_at', 'updated_at']

    def question_text_short(self, obj):
        return obj.question_text[:80] + '...' if len(obj.question_text) > 80 else obj.question_text
    question_text_short.short_description = 'Question'
