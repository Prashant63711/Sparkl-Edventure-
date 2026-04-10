from decimal import Decimal
from rest_framework import serializers
from django.db import transaction

from .models import Quiz, QuizQuestionMapping, QuizAttempt, AttemptAnswer
from apps.questions.models import Question
from apps.accounts.models import Student


# ── CMS Serializers ─────────────────────────────────────────────────────────────

class QuizSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True, default=None)
    question_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = [
            'id', 'title', 'description', 'no_of_questions', 'total_score',
            'duration_minutes', 'is_published', 'created_by_name', 'question_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'created_by_name', 'question_count']

    def get_question_count(self, obj):
        return obj.question_mappings.count()


class QuizCreateSerializer(serializers.ModelSerializer):
    """Step 1: Create quiz metadata."""
    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'duration_minutes', 'is_published']
        read_only_fields = ['id']


class QuizMappingInputSerializer(serializers.Serializer):
    """Single row in the Step 2 bulk mapping grid."""
    question_id = serializers.IntegerField()
    order = serializers.IntegerField(min_value=1)
    marks = serializers.DecimalField(max_digits=5, decimal_places=2, min_value=Decimal('0'))


class QuizMappingBulkSerializer(serializers.Serializer):
    """Step 2: Bulk create/replace question mappings for a quiz."""
    mappings = QuizMappingInputSerializer(many=True)

    def validate_mappings(self, value):
        if not value:
            raise serializers.ValidationError("At least one question mapping is required.")

        orders = [m['order'] for m in value]
        if len(orders) != len(set(orders)):
            raise serializers.ValidationError("Duplicate 'order' values found in mappings.")

        qids = [m['question_id'] for m in value]
        if len(qids) != len(set(qids)):
            raise serializers.ValidationError("Duplicate 'question_id' values found in mappings.")

        existing_ids = set(
            Question.objects.filter(id__in=qids).values_list('id', flat=True)
        )
        missing = set(qids) - existing_ids
        if missing:
            raise serializers.ValidationError(
                f"Question IDs not found: {', '.join(str(i) for i in sorted(missing))}"
            )
        return value

    @transaction.atomic
    def save(self, quiz):
        mappings_data = self.validated_data['mappings']

        # Delete existing mappings and rebuild
        QuizQuestionMapping.objects.filter(quiz=quiz).delete()

        bulk_objs = []
        total_score = 0
        for m in mappings_data:
            bulk_objs.append(QuizQuestionMapping(
                quiz=quiz,
                question_id=m['question_id'],
                order=m['order'],
                marks=m['marks'],
            ))
            total_score += float(m['marks'])

        QuizQuestionMapping.objects.bulk_create(bulk_objs)

        # Update quiz aggregate fields
        quiz.no_of_questions = len(bulk_objs)
        quiz.total_score = total_score
        quiz.save(update_fields=['no_of_questions', 'total_score', 'updated_at'])
        return quiz


class QuizMappingDetailSerializer(serializers.ModelSerializer):
    question_text = serializers.CharField(source='question.question_text', read_only=True)
    correct_option = serializers.CharField(source='question.correct_option', read_only=True)

    class Meta:
        model = QuizQuestionMapping
        fields = ['id', 'question_id', 'question_text', 'correct_option', 'order', 'marks']


# ── Analytics Serializers ───────────────────────────────────────────────────────

class AttemptAnswerReportSerializer(serializers.ModelSerializer):
    question_id = serializers.IntegerField(source='question.id', read_only=True)
    question_text = serializers.CharField(source='question.question_text', read_only=True)
    options = serializers.JSONField(source='question.options', read_only=True)
    correct_option = serializers.CharField(source='question.correct_option', read_only=True)
    solution_text = serializers.CharField(source='question.solution_text', read_only=True)

    class Meta:
        model = AttemptAnswer
        fields = [
            'question_id', 'question_text', 'options',
            'selected_option', 'correct_option', 'is_correct', 'marks_awarded', 'solution_text'
        ]


class AttemptReportSerializer(serializers.ModelSerializer):
    student_id = serializers.IntegerField(source='student.id', read_only=True)
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_username = serializers.CharField(source='student.username', read_only=True)
    answers = AttemptAnswerReportSerializer(many=True, read_only=True)

    class Meta:
        model = QuizAttempt
        fields = [
            'id', 'student_id', 'student_name', 'student_username',
            'status', 'score', 'started_at', 'submitted_at', 'answers'
        ]


# ── Student Serializers ─────────────────────────────────────────────────────────

class StudentDashboardQuizSerializer(serializers.ModelSerializer):
    """Quiz card on the student dashboard with dynamic status button."""
    attempt_status = serializers.SerializerMethodField()
    attempt_id = serializers.SerializerMethodField()
    score = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = [
            'id', 'title', 'description', 'no_of_questions',
            'total_score', 'duration_minutes',
            'attempt_status', 'attempt_id', 'score'
        ]

    def _get_attempt(self, obj):
        student = self.context['request'].user
        if not hasattr(self, '_attempt_cache'):
            self._attempt_cache = {}
        if obj.id not in self._attempt_cache:
            try:
                self._attempt_cache[obj.id] = QuizAttempt.objects.get(quiz=obj, student=student)
            except QuizAttempt.DoesNotExist:
                self._attempt_cache[obj.id] = None
        return self._attempt_cache[obj.id]

    def get_attempt_status(self, obj):
        attempt = self._get_attempt(obj)
        if attempt is None:
            return 'not_started'
        return attempt.status

    def get_attempt_id(self, obj):
        attempt = self._get_attempt(obj)
        return attempt.id if attempt else None

    def get_score(self, obj):
        attempt = self._get_attempt(obj)
        if attempt and attempt.status == QuizAttempt.Status.COMPLETED:
            return str(attempt.score)
        return None


class QuestionForStudentSerializer(serializers.Serializer):
    """Single question served to student during the test (no correct_option exposed)."""
    mapping_id = serializers.IntegerField()
    order = serializers.IntegerField()
    total_questions = serializers.IntegerField()
    marks = serializers.DecimalField(max_digits=5, decimal_places=2)
    question_id = serializers.IntegerField()
    question_text = serializers.CharField()
    options = serializers.JSONField()
    selected_option = serializers.CharField(allow_null=True)


class SaveAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    selected_option = serializers.CharField(max_length=1, allow_null=True, required=False)
    time_remaining_seconds = serializers.IntegerField(min_value=0)

    def validate_selected_option(self, value):
        if value is not None and value not in ('A', 'B', 'C', 'D'):
            raise serializers.ValidationError("selected_option must be one of: A, B, C, D.")
        return value


class AttemptResultSerializer(serializers.ModelSerializer):
    answers = AttemptAnswerReportSerializer(many=True, read_only=True)
    total_score = serializers.DecimalField(
        source='quiz.total_score', max_digits=7, decimal_places=2, read_only=True
    )
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)

    class Meta:
        model = QuizAttempt
        fields = [
            'id', 'quiz_title', 'status', 'score', 'total_score',
            'started_at', 'submitted_at', 'answers'
        ]
