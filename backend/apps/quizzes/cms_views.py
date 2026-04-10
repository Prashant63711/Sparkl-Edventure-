"""
CMS Views for Quiz management.
All views require CMSJWTAuthentication.
"""
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response

from apps.accounts.authentication import CMSJWTAuthentication
from .models import Quiz, QuizQuestionMapping, QuizAttempt
from .serializers import (
    QuizSerializer, QuizCreateSerializer,
    QuizMappingBulkSerializer, QuizMappingDetailSerializer,
    AttemptReportSerializer,
)


class CMSQuizListCreateView(APIView):
    """
    GET  /api/cms/quizzes/   — List all quizzes
    POST /api/cms/quizzes/   — Step 1: Create quiz metadata
    """
    authentication_classes = [CMSJWTAuthentication]

    def get(self, request):
        quizzes = Quiz.objects.select_related('created_by').prefetch_related('question_mappings').all()
        serializer = QuizSerializer(quizzes, many=True)
        return Response({'count': quizzes.count(), 'results': serializer.data})

    def post(self, request):
        serializer = QuizCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        quiz = serializer.save(created_by=request.user)
        return Response(QuizSerializer(quiz).data, status=status.HTTP_201_CREATED)


class CMSQuizDetailView(APIView):
    """
    GET    /api/cms/quizzes/{id}/
    PATCH  /api/cms/quizzes/{id}/
    DELETE /api/cms/quizzes/{id}/
    """
    authentication_classes = [CMSJWTAuthentication]

    def _get_quiz(self, pk):
        try:
            return Quiz.objects.select_related('created_by').get(pk=pk)
        except Quiz.DoesNotExist:
            return None

    def get(self, request, pk):
        quiz = self._get_quiz(pk)
        if not quiz:
            return Response({'error': 'Quiz not found.'}, status=status.HTTP_404_NOT_FOUND)
        mappings = QuizQuestionMapping.objects.filter(quiz=quiz).select_related('question')
        return Response({
            **QuizSerializer(quiz).data,
            'mappings': QuizMappingDetailSerializer(mappings, many=True).data,
        })

    def patch(self, request, pk):
        quiz = self._get_quiz(pk)
        if not quiz:
            return Response({'error': 'Quiz not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = QuizCreateSerializer(quiz, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(QuizSerializer(quiz).data)

    def delete(self, request, pk):
        quiz = self._get_quiz(pk)
        if not quiz:
            return Response({'error': 'Quiz not found.'}, status=status.HTTP_404_NOT_FOUND)
        quiz.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CMSQuizQuestionMappingView(APIView):
    """
    GET  /api/cms/quizzes/{id}/questions/   — Get current mappings
    POST /api/cms/quizzes/{id}/questions/   — Step 2: Bulk upsert mappings
    """
    authentication_classes = [CMSJWTAuthentication]

    def _get_quiz(self, pk):
        try:
            return Quiz.objects.get(pk=pk)
        except Quiz.DoesNotExist:
            return None

    def get(self, request, pk):
        quiz = self._get_quiz(pk)
        if not quiz:
            return Response({'error': 'Quiz not found.'}, status=status.HTTP_404_NOT_FOUND)
        mappings = QuizQuestionMapping.objects.filter(quiz=quiz).select_related('question')
        return Response({
            'quiz_id': quiz.id,
            'quiz_title': quiz.title,
            'mappings': QuizMappingDetailSerializer(mappings, many=True).data,
        })

    def post(self, request, pk):
        quiz = self._get_quiz(pk)
        if not quiz:
            return Response({'error': 'Quiz not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = QuizMappingBulkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        quiz = serializer.save(quiz=quiz)

        mappings = QuizQuestionMapping.objects.filter(quiz=quiz).select_related('question')
        return Response({
            'quiz_id': quiz.id,
            'no_of_questions': quiz.no_of_questions,
            'total_score': str(quiz.total_score),
            'mappings': QuizMappingDetailSerializer(mappings, many=True).data,
        }, status=status.HTTP_200_OK)


class CMSQuizReportView(APIView):
    """
    GET /api/cms/quizzes/{id}/report/
    Returns all student attempts for a quiz with detailed answer breakdowns.
    """
    authentication_classes = [CMSJWTAuthentication]

    def get(self, request, pk):
        try:
            quiz = Quiz.objects.get(pk=pk)
        except Quiz.DoesNotExist:
            return Response({'error': 'Quiz not found.'}, status=status.HTTP_404_NOT_FOUND)

        attempts = (
            QuizAttempt.objects
            .filter(quiz=quiz)
            .select_related('student')
            .prefetch_related('answers__question')
            .order_by('-started_at')
        )
        serializer = AttemptReportSerializer(attempts, many=True)
        return Response({
            'quiz_id': quiz.id,
            'quiz_title': quiz.title,
            'total_score': str(quiz.total_score),
            'participant_count': attempts.count(),
            'results': serializer.data,
        })
