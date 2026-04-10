from django.urls import path
from .views import CMSLoginView, StudentLoginView, StudentRegisterView, TokenRefreshView

urlpatterns = [
    path('cms/login/', CMSLoginView.as_view(), name='cms-login'),
    path('student/login/', StudentLoginView.as_view(), name='student-login'),
    path('student/register/', StudentRegisterView.as_view(), name='student-register'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
]
