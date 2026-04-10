from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import AccessToken
from rest_framework_simplejwt.exceptions import TokenError

from apps.accounts.models import CMSUser, Student


class CMSJWTAuthentication(BaseAuthentication):
    """
    Validates Bearer tokens that carry user_type='cms_admin'.
    Attaches a lightweight dict as request.user so DRF IsAuthenticated passes.
    """

    def authenticate(self, request):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return None
        raw_token = auth_header.split(' ', 1)[1]
        try:
            token = AccessToken(raw_token)
        except TokenError:
            raise AuthenticationFailed('Invalid or expired token.')

        if token.get('user_type') != 'cms_admin':
            raise AuthenticationFailed('This endpoint requires a CMS admin token.')

        try:
            user = CMSUser.objects.get(id=token['user_id'], is_active=True)
        except CMSUser.DoesNotExist:
            raise AuthenticationFailed('CMS user not found or inactive.')

        return (user, token)


class StudentJWTAuthentication(BaseAuthentication):
    """
    Validates Bearer tokens that carry user_type='student'.
    Attaches the Student model instance as request.user.
    """

    def authenticate(self, request):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return None
        raw_token = auth_header.split(' ', 1)[1]
        try:
            token = AccessToken(raw_token)
        except TokenError:
            raise AuthenticationFailed('Invalid or expired token.')

        if token.get('user_type') != 'student':
            raise AuthenticationFailed('This endpoint requires a student token.')

        try:
            student = Student.objects.get(id=token['user_id'], is_active=True)
        except Student.DoesNotExist:
            raise AuthenticationFailed('Student not found or inactive.')

        return (student, token)
