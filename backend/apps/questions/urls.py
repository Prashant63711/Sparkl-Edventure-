from django.urls import path
from .views import QuestionListCreateView, QuestionDetailView

urlpatterns = [
    path('questions/', QuestionListCreateView.as_view(), name='cms-question-list'),
    path('questions/<int:pk>/', QuestionDetailView.as_view(), name='cms-question-detail'),
]
