"""
Student-facing Views for quiz-taking.
All views require StudentJWTAuthentication.
"""
from django.utils import timezone
from django.db import transaction

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response

from apps.accounts.authentication import StudentJWTAuthentication
from apps.questions.models import Question
from .models import Quiz, QuizQuestionMapping, QuizAttempt, AttemptAnswer
from .serializers import (
    StudentDashboardQuizSerializer, QuestionForStudentSerializer,
    SaveAnswerSerializer, AttemptResultSerializer,
)


class StudentDashboardView(APIView):
    """
    GET /api/student/dashboard/
    Returns all published quizzes, each decorated with the student's attempt status.
    """
    authentication_classes = [StudentJWTAuthentication]

    def get(self, request):
        quizzes = Quiz.objects.filter(is_published=True).order_by('-created_at')
        serializer = StudentDashboardQuizSerializer(
            quizzes, many=True, context={'request': request}
        )
        return Response({'count': quizzes.count(), 'results': serializer.data})


class StudentStartAttemptView(APIView):
    """
    POST /api/student/quizzes/{quiz_id}/start/
    - If no attempt exists: creates one and pre-populates AttemptAnswer rows.
    - If in_progress: resumes (returns existing attempt data).
    - If completed: returns 409.
    """
    authentication_classes = [StudentJWTAuthentication]

    def post(self, request, quiz_id):
        try:
            quiz = Quiz.objects.get(pk=quiz_id, is_published=True)
        except Quiz.DoesNotExist:
            return Response({'error': 'Quiz not found or not available.'}, status=status.HTTP_404_NOT_FOUND)

        student = request.user
        existing = QuizAttempt.objects.filter(quiz=quiz, student=student).first()

        if existing:
            if existing.status == QuizAttempt.Status.COMPLETED:
                return Response(
                    {'error': 'You have already completed this quiz.', 'attempt_id': existing.id},
                    status=status.HTTP_409_CONFLICT
                )
            # Resume in-progress attempt
            return Response({
                'attempt_id': existing.id,
                'status': existing.status,
                'time_remaining_seconds': existing.time_remaining_seconds,
                'message': 'Resuming your saved attempt.',
            })

        # Create new attempt
        with transaction.atomic():
            attempt = QuizAttempt.objects.create(
                quiz=quiz,
                student=student,
                status=QuizAttempt.Status.IN_PROGRESS,
                time_remaining_seconds=quiz.duration_minutes * 60,
            )
            # Pre-populate answer rows for every question in the quiz
            mappings = QuizQuestionMapping.objects.filter(quiz=quiz).select_related('question')
            answer_rows = [
                AttemptAnswer(
                    attempt=attempt,
                    question=m.question,
                    selected_option=None,
                    is_correct=None,
                    marks_awarded=0,
                )
                for m in mappings
            ]
            AttemptAnswer.objects.bulk_create(answer_rows)

        return Response({
            'attempt_id': attempt.id,
            'status': attempt.status,
            'time_remaining_seconds': attempt.time_remaining_seconds,
            'message': 'Attempt started. Good luck!',
        }, status=status.HTTP_201_CREATED)


class StudentQuestionView(APIView):
    """
    GET /api/student/attempts/{attempt_id}/question/{order}/
    Returns one question by its order number (1-indexed), without revealing the correct answer.
    """
    authentication_classes = [StudentJWTAuthentication]

    def get(self, request, attempt_id, order):
        try:
            attempt = QuizAttempt.objects.select_related('quiz').get(
                pk=attempt_id, student=request.user
            )
        except QuizAttempt.DoesNotExist:
            return Response({'error': 'Attempt not found.'}, status=status.HTTP_404_NOT_FOUND)

        if attempt.status == QuizAttempt.Status.COMPLETED:
            return Response({'error': 'This attempt is already completed.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            mapping = QuizQuestionMapping.objects.select_related('question').get(
                quiz=attempt.quiz, order=order
            )
        except QuizQuestionMapping.DoesNotExist:
            return Response({'error': f'Question at order {order} not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Fetch student's saved answer for this question
        answer = AttemptAnswer.objects.filter(
            attempt=attempt, question=mapping.question
        ).first()

        total_questions = QuizQuestionMapping.objects.filter(quiz=attempt.quiz).count()

        data = {
            'mapping_id': mapping.id,
            'order': mapping.order,
            'total_questions': total_questions,
            'marks': mapping.marks,
            'question_id': mapping.question.id,
            'question_text': mapping.question.question_text,
            'options': mapping.question.options,
            'selected_option': answer.selected_option if answer else None,
        }
        serializer = QuestionForStudentSerializer(data)
        return Response({
            **serializer.data,
            'time_remaining_seconds': attempt.time_remaining_seconds,
        })


class StudentSaveAnswerView(APIView):
    """
    POST /api/student/attempts/{attempt_id}/answer/
    Saves an answer and syncs the remaining time.
    """
    authentication_classes = [StudentJWTAuthentication]

    def post(self, request, attempt_id):
        try:
            attempt = QuizAttempt.objects.get(pk=attempt_id, student=request.user)
        except QuizAttempt.DoesNotExist:
            return Response({'error': 'Attempt not found.'}, status=status.HTTP_404_NOT_FOUND)

        if attempt.status == QuizAttempt.Status.COMPLETED:
            return Response({'error': 'This attempt is already completed.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = SaveAnswerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        question_id = serializer.validated_data['question_id']
        selected_option = serializer.validated_data.get('selected_option')
        time_remaining = serializer.validated_data['time_remaining_seconds']

        try:
            answer = AttemptAnswer.objects.get(attempt=attempt, question_id=question_id)
        except AttemptAnswer.DoesNotExist:
            return Response({'error': 'Question not part of this attempt.'}, status=status.HTTP_400_BAD_REQUEST)

        # Save the answer
        answer.selected_option = selected_option
        answer.save(update_fields=['selected_option'])

        # Sync time remaining
        attempt.time_remaining_seconds = time_remaining
        attempt.save(update_fields=['time_remaining_seconds'])

        return Response({
            'question_id': question_id,
            'selected_option': selected_option,
            'time_remaining_seconds': time_remaining,
            'message': 'Answer saved.',
        })


class StudentSubmitAttemptView(APIView):
    """
    POST /api/student/attempts/{attempt_id}/submit/
    Finalizes the attempt — grades all answers and records the score.
    Safe to call multiple times (idempotent if already completed).
    """
    authentication_classes = [StudentJWTAuthentication]

    def post(self, request, attempt_id):
        try:
            attempt = QuizAttempt.objects.select_related('quiz').get(
                pk=attempt_id, student=request.user
            )
        except QuizAttempt.DoesNotExist:
            return Response({'error': 'Attempt not found.'}, status=status.HTTP_404_NOT_FOUND)

        if attempt.status == QuizAttempt.Status.COMPLETED:
            return Response({
                'attempt_id': attempt.id,
                'status': attempt.status,
                'score': str(attempt.score),
                'total_score': str(attempt.quiz.total_score),
                'message': 'Already submitted.',
            })

        with transaction.atomic():
            answers = AttemptAnswer.objects.filter(attempt=attempt).select_related('question')
            # Get per-question marks from the mapping
            mappings = {
                m.question_id: m.marks
                for m in QuizQuestionMapping.objects.filter(quiz=attempt.quiz)
            }

            total_score = 0
            for answer in answers:
                if answer.selected_option is not None:
                    is_correct = (answer.selected_option == answer.question.correct_option)
                    marks = float(mappings.get(answer.question_id, 0)) if is_correct else 0
                    answer.is_correct = is_correct
                    answer.marks_awarded = marks
                    total_score += marks
                else:
                    answer.is_correct = False
                    answer.marks_awarded = 0
                answer.save(update_fields=['is_correct', 'marks_awarded'])

            attempt.status = QuizAttempt.Status.COMPLETED
            attempt.score = total_score
            attempt.submitted_at = timezone.now()
            attempt.time_remaining_seconds = 0
            attempt.save(update_fields=['status', 'score', 'submitted_at', 'time_remaining_seconds'])

        return Response({
            'attempt_id': attempt.id,
            'status': attempt.status,
            'score': str(attempt.score),
            'total_score': str(attempt.quiz.total_score),
            'message': 'Test submitted successfully!',
        })


class StudentAttemptResultView(APIView):
    """
    GET /api/student/attempts/{attempt_id}/result/
    Returns the full result with per-question breakdown (correct/incorrect highlights).
    """
    authentication_classes = [StudentJWTAuthentication]

    def get(self, request, attempt_id):
        try:
            attempt = (
                QuizAttempt.objects
                .select_related('quiz')
                .prefetch_related('answers__question')
                .get(pk=attempt_id, student=request.user)
            )
        except QuizAttempt.DoesNotExist:
            return Response({'error': 'Attempt not found.'}, status=status.HTTP_404_NOT_FOUND)

        if attempt.status != QuizAttempt.Status.COMPLETED:
            return Response(
                {'error': 'Results are only available after the quiz is submitted.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = AttemptResultSerializer(attempt)
        return Response(serializer.data)
