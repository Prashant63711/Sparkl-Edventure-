from rest_framework import serializers
from .models import Question


class QuestionSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(
        source='created_by.full_name', read_only=True, default=None
    )

    class Meta:
        model = Question
        fields = [
            'id', 'question_text', 'options', 'correct_option',
            'solution_text', 'default_marks', 'created_by_name', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'created_by_name']

    def validate_options(self, value):
        required_keys = {'A', 'B', 'C', 'D'}
        if not isinstance(value, dict):
            raise serializers.ValidationError("Options must be a JSON object.")
        missing = required_keys - set(value.keys())
        if missing:
            raise serializers.ValidationError(f"Options must contain keys: {', '.join(sorted(missing))}")
        for k, v in value.items():
            if k not in required_keys:
                raise serializers.ValidationError(f"Invalid option key: '{k}'. Allowed: A, B, C, D.")
            if not isinstance(v, str) or not v.strip():
                raise serializers.ValidationError(f"Option '{k}' must be a non-empty string.")
        return value

    def validate_correct_option(self, value):
        if value not in ('A', 'B', 'C', 'D'):
            raise serializers.ValidationError("correct_option must be one of: A, B, C, D.")
        return value


class QuestionListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for dropdowns / mapping grid."""
    class Meta:
        model = Question
        fields = ['id', 'question_text', 'correct_option', 'default_marks']
