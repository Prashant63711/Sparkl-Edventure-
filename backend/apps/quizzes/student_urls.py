from django.urls import path
from .student_views import (
    StudentDashboardView, StudentStartAttemptView,
    StudentQuestionView, StudentSaveAnswerView,
    StudentSubmitAttemptView, StudentAttemptResultView,
)

urlpatterns = [
    path('dashboard/', StudentDashboardView.as_view(), name='student-dashboard'),
    path('quizzes/<int:quiz_id>/start/', StudentStartAttemptView.as_view(), name='student-start-attempt'),
    path('attempts/<int:attempt_id>/question/<int:order>/', StudentQuestionView.as_view(), name='student-question'),
    path('attempts/<int:attempt_id>/answer/', StudentSaveAnswerView.as_view(), name='student-save-answer'),
    path('attempts/<int:attempt_id>/submit/', StudentSubmitAttemptView.as_view(), name='student-submit'),
    path('attempts/<int:attempt_id>/result/', StudentAttemptResultView.as_view(), name='student-result'),
]
