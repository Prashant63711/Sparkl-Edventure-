from rest_framework import serializers
from .models import CMSUser, Student


# ── CMS Users ──────────────────────────────────────────────────────────────────

class CMSLoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})


class CMSUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CMSUser
        fields = ['id', 'username', 'email', 'full_name', 'is_active', 'created_at']


# ── Students ───────────────────────────────────────────────────────────────────

class StudentLoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})


class StudentRegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    full_name = serializers.CharField(max_length=255)

    def validate_username(self, value):
        if Student.objects.filter(username=value).exists():
            raise serializers.ValidationError("A student with this username already exists.")
        return value

    def validate_email(self, value):
        if Student.objects.filter(email=value).exists():
            raise serializers.ValidationError("A student with this email already exists.")
        return value

    def create(self, validated_data):
        student = Student(
            username=validated_data['username'],
            email=validated_data['email'],
            full_name=validated_data['full_name'],
        )
        student.set_password(validated_data['password'])
        student.save()
        return student


class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ['id', 'username', 'email', 'full_name', 'is_active', 'created_at']
