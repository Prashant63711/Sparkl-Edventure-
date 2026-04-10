"""
sparkl URL Configuration
"""
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/cms/', include('apps.questions.urls')),
    path('api/cms/', include('apps.quizzes.cms_urls')),
    path('api/student/', include('apps.quizzes.student_urls')),
]
