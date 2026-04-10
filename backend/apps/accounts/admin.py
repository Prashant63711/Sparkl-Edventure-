from django.contrib import admin
from .models import CMSUser, Student


@admin.register(CMSUser)
class CMSUserAdmin(admin.ModelAdmin):
    list_display = ['id', 'username', 'full_name', 'email', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['username', 'email', 'full_name']
    readonly_fields = ['created_at', 'updated_at']

    def save_model(self, request, obj, form, change):
        """Hash the password when saving through admin."""
        raw_password = form.cleaned_data.get('password')
        if raw_password and not raw_password.startswith('pbkdf2_'):
            obj.set_password(raw_password)
        super().save_model(request, obj, form, change)


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['id', 'username', 'full_name', 'email', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['username', 'email', 'full_name']
    readonly_fields = ['created_at', 'updated_at']
