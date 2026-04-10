from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response

from apps.accounts.authentication import CMSJWTAuthentication
from .models import Question
from .serializers import QuestionSerializer, QuestionListSerializer


class QuestionListCreateView(APIView):
    """
    GET  /api/cms/questions/    — List all questions
    POST /api/cms/questions/    — Create a new question
    """
    authentication_classes = [CMSJWTAuthentication]

    def get(self, request):
        qs = Question.objects.select_related('created_by').all()
        # Support ?brief=true for lightweight list (mapping grid)
        if request.query_params.get('brief') == 'true':
            serializer = QuestionListSerializer(qs, many=True)
        else:
            serializer = QuestionSerializer(qs, many=True)
        return Response({'count': qs.count(), 'results': serializer.data})

    def post(self, request):
        serializer = QuestionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(created_by=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class QuestionDetailView(APIView):
    """
    GET    /api/cms/questions/{id}/   — Retrieve a question
    PATCH  /api/cms/questions/{id}/   — Partially update a question
    DELETE /api/cms/questions/{id}/   — Delete a question
    """
    authentication_classes = [CMSJWTAuthentication]

    def _get_object(self, pk):
        try:
            return Question.objects.select_related('created_by').get(pk=pk)
        except Question.DoesNotExist:
            return None

    def get(self, request, pk):
        question = self._get_object(pk)
        if not question:
            return Response({'error': 'Question not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(QuestionSerializer(question).data)

    def patch(self, request, pk):
        question = self._get_object(pk)
        if not question:
            return Response({'error': 'Question not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = QuestionSerializer(question, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        question = self._get_object(pk)
        if not question:
            return Response({'error': 'Question not found.'}, status=status.HTTP_404_NOT_FOUND)
        question.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
