from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.views import exception_handler
from rest_framework.response import Response


def generate_tokens_for_cms_user(user):
    """
    Generate JWT tokens manually for a CMSUser (which is not a Django auth.User).
    We embed the user id, type, and name into the token payload.
    """
    refresh = RefreshToken()
    refresh['user_id'] = user.id
    refresh['user_type'] = 'cms_admin'
    refresh['username'] = user.username
    refresh['full_name'] = user.full_name
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


def generate_tokens_for_student(student):
    """
    Generate JWT tokens manually for a Student (not a Django auth.User).
    """
    refresh = RefreshToken()
    refresh['user_id'] = student.id
    refresh['user_type'] = 'student'
    refresh['username'] = student.username
    refresh['full_name'] = student.full_name
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


def custom_exception_handler(exc, context):
    """
    Custom DRF exception handler that wraps validation errors in a consistent shape.
    """
    response = exception_handler(exc, context)
    if response is not None:
        # Flatten list-wrapped errors for cleaner API output
        errors = response.data
        if isinstance(errors, dict):
            flat = {}
            for key, value in errors.items():
                if isinstance(value, list) and len(value) == 1:
                    flat[key] = value[0]
                else:
                    flat[key] = value
            response.data = flat
    return response
