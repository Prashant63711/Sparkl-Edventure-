from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken

from .models import CMSUser, Student
from .serializers import (
    CMSLoginSerializer, CMSUserSerializer,
    StudentLoginSerializer, StudentRegisterSerializer, StudentSerializer
)
from .utils import generate_tokens_for_cms_user, generate_tokens_for_student


class CMSLoginView(APIView):
    """POST /api/auth/cms/login/ — Authenticate a CMS admin."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CMSLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        username = serializer.validated_data['username']
        password = serializer.validated_data['password']

        try:
            user = CMSUser.objects.get(username=username, is_active=True)
        except CMSUser.DoesNotExist:
            return Response(
                {'error': 'Incorrect username/password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.check_password(password):
            return Response(
                {'error': 'Incorrect username/password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        tokens = generate_tokens_for_cms_user(user)
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': CMSUserSerializer(user).data,
            'role': 'cms_admin',
        }, status=status.HTTP_200_OK)


class StudentLoginView(APIView):
    """POST /api/auth/student/login/ — Authenticate a student."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = StudentLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        username = serializer.validated_data['username']
        password = serializer.validated_data['password']

        try:
            student = Student.objects.get(username=username, is_active=True)
        except Student.DoesNotExist:
            return Response(
                {'error': 'Incorrect username/password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not student.check_password(password):
            return Response(
                {'error': 'Incorrect username/password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        tokens = generate_tokens_for_student(student)
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': StudentSerializer(student).data,
            'role': 'student',
        }, status=status.HTTP_200_OK)


class StudentRegisterView(APIView):
    """POST /api/auth/student/register/ — Self-register a new student."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = StudentRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        student = serializer.save()

        tokens = generate_tokens_for_student(student)
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': StudentSerializer(student).data,
            'role': 'student',
        }, status=status.HTTP_201_CREATED)


class TokenRefreshView(APIView):
    """POST /api/auth/token/refresh/ — Refresh an access token."""
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response({'error': 'Refresh token is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            refresh = RefreshToken(refresh_token)
            return Response({
                'access': str(refresh.access_token),
            })
        except Exception:
            return Response({'error': 'Invalid or expired refresh token.'}, status=status.HTTP_401_UNAUTHORIZED)
