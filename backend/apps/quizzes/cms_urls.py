from django.urls import path
from .cms_views import (
    CMSQuizListCreateView, CMSQuizDetailView,
    CMSQuizQuestionMappingView, CMSQuizReportView,
)

urlpatterns = [
    path('quizzes/', CMSQuizListCreateView.as_view(), name='cms-quiz-list'),
    path('quizzes/<int:pk>/', CMSQuizDetailView.as_view(), name='cms-quiz-detail'),
    path('quizzes/<int:pk>/questions/', CMSQuizQuestionMappingView.as_view(), name='cms-quiz-questions'),
    path('quizzes/<int:pk>/report/', CMSQuizReportView.as_view(), name='cms-quiz-report'),
]
